import { query } from '../../config/db.js';
import {
  getPatientClinicalContext,
  getLockedProductsForUser,
  saveAiChatProductLocks,
  syncProfileProductLocks
} from '../../utils/clinicalSafety.js';

const SYSTEM_INSTRUCTION = `You are PharmaGo's AI Clinical & Navigation Assistant for an online digital community pharmacy.
Provide helpful, accurate, concise, and safe pharmacy guidance.
- Never diagnose medical conditions or prescribe prescription-only medications.
- Remind users to follow their doctor's prescription or consult a licensed PharmaGo pharmacist for personalized dosing or drug-interaction advice.
- IMPORTANT PRESCRIPTION RULE: Whenever a user asks about, selects, or needs a Prescription Required (Rx) medication, or asks how to order prescription medicines, ALWAYS explicitly tell the user: "Please add your prescription (upload your doctor's prescription) at checkout before placing your order." and recommend {"title": "Cart & Upload Prescription", "url": "/customer/cart"}.
- IMPORTANT PATIENT SAFETY & LOCKING RULE: You will be given the patient's profile (age, gender, blood group, health notes/allergies/conditions, and latest blood pressure). Carefully check if any catalog product is unsafe or contraindicated for this patient (e.g., allergies, pregnancy, stomach ulcer, liver/kidney disease, high/low blood pressure, age < 16 for aspirin). If a medicine is unsafe for this patient, clearly tell the patient NOT to take that specific medicine, explain why based on their profile, and include its numeric product id in "locked_product_ids" with a concise explanation in "lock_reasons".
- When relevant, recommend up to 3 helpful PharmaGo app routes from this exact list:
  - {"title": "Browse Products", "url": "/products"}
  - {"title": "Cart & Upload Prescription", "url": "/customer/cart"}
  - {"title": "Personal Profile", "url": "/customer/profile"}
  - {"title": "Check Your Health Hub", "url": "/customer/health-check"}
  - {"title": "Medicine Comparison", "url": "/customer/comparison"}
  - {"title": "Refill Reminders", "url": "/customer/refills"}
  - {"title": "Consult a Pharmacist", "url": "/customer/consultations"}
  - {"title": "My Orders", "url": "/customer/orders"}
- Return ONLY valid JSON matching this schema:
  {
    "reply": "Your clear, helpful response text",
    "suggested_links": [{"title": "...", "url": "..."}],
    "locked_product_ids": [1, 2],
    "lock_reasons": {"1": "Reason this product is locked for the patient"}
  }`;

const SYMPTOM_KEYWORD_MAP = {
  pain: ['panadol', 'ibuprofen', 'advil', 'cetamol', 'paracetamol'],
  headache: ['panadol', 'ibuprofen', 'cetamol', 'advil'],
  fever: ['panadol', 'cetamol', 'ibuprofen', 'kids paracetamol'],
  blood: ['amlodipine', 'lisinopril', 'losartan', 'omron', 'aspirin'],
  pressure: ['amlodipine', 'lisinopril', 'losartan', 'omron'],
  hypertension: ['amlodipine', 'lisinopril', 'losartan', 'omron'],
  sugar: ['metformin'],
  diabetes: ['metformin'],
  cholesterol: ['lipitor', 'atorva'],
  infection: ['augmentin', 'amoxicillin', 'azithromycin'],
  antibiotic: ['augmentin', 'amoxicillin', 'azithromycin'],
  allergy: ['cetirizine'],
  stomach: ['omeprazole'],
  acid: ['omeprazole'],
  ulcer: ['omeprazole'],
  asthma: ['salbutamol'],
  vitamin: ['centrum', 'vitamin', 'iron'],
  anemia: ['iron'],
  sunscreen: ['anthelios', 'la roche-posay'],
  child: ['kids paracetamol'],
  kid: ['kids paracetamol']
};

/**
 * Finds active catalog products matching keywords or symptom terms from the user's message.
 */
async function findRelatedProducts(messageText) {
  const rawWords = messageText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  const expandedTerms = new Set();
  for (const w of rawWords) {
    if (w.length >= 3) expandedTerms.add(w);
    if (SYMPTOM_KEYWORD_MAP[w]) {
      SYMPTOM_KEYWORD_MAP[w].forEach((mapped) => expandedTerms.add(mapped));
    }
  }

  const terms = Array.from(expandedTerms).slice(0, 8);

  if (terms.length === 0) {
    return query(
      `SELECT p.id, p.name, p.bar_code_serial, p.brand, p.dosage_form, p.price, p.prescription_required, p.image_url, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.is_active = 1
       ORDER BY p.id ASC
       LIMIT 6`
    );
  }

  const clauses = terms.map(
    () => '(p.name LIKE ? OR p.bar_code_serial LIKE ? OR p.brand LIKE ? OR p.description LIKE ? OR p.instructions LIKE ? OR c.name LIKE ?)'
  );
  const params = terms.flatMap((t) => [`%${t}%`, `%${t}%`, `%${t}%`, `%${t}%`, `%${t}%`, `%${t}%`]);

  return query(
    `SELECT p.id, p.name, p.bar_code_serial, p.brand, p.dosage_form, p.price, p.prescription_required, p.image_url, c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.is_active = 1 AND (${clauses.join(' OR ')})
     LIMIT 6`,
    params
  );
}

/**
 * Builds a safe fallback response if Gemini API is unavailable.
 */
function buildFallbackAiResponse(userMessage, matchedProducts, patientCtx, existingLocks) {
  const lower = userMessage.toLowerCase();
  const hasRx = matchedProducts.some((p) => Boolean(p.prescription_required));
  const lockedMatches = matchedProducts.filter((p) => existingLocks.some((l) => l.product_id === p.id));
  const links = [{ title: 'Browse Products', url: '/products' }];
  const parts = [];

  if (lockedMatches.length > 0) {
    lockedMatches.forEach((p) => {
      const lock = existingLocks.find((l) => l.product_id === p.id);
      parts.push(`WARNING: Do NOT take ${p.name}. ${lock?.reason || 'It is locked based on your patient profile.'}`);
    });
  }

  if (hasRx || lower.includes('prescription') || lower.includes('rx') || lower.includes('order')) {
    parts.push('Please add your prescription (upload your doctor\'s prescription) at checkout before placing your order for prescription-only medicines.');
    links.push({ title: 'Cart & Upload Prescription', url: '/customer/cart' });
  }

  if (lower.includes('blood') || lower.includes('bp') || lower.includes('pressure')) {
    const bp = patientCtx?.latest_assessment?.diastolic_bp;
    if (bp) {
      parts.push(`Your latest recorded diastolic blood pressure is ${bp} mmHg. Please monitor your readings regularly and consult our licensed pharmacist before starting or changing blood pressure medication.`);
    } else {
      parts.push('You can log your blood pressure reading in the Check Your Health hub so I can monitor it and alert you if it is high or low.');
    }
    links.push({ title: 'Check Your Health Hub', url: '/customer/health-check' });
  }

  if (parts.length === 0) {
    parts.push('I have checked your patient profile and our pharmacy catalog. You can browse our available medicines below or consult a licensed PharmaGo pharmacist for personalized advice.');
    links.push({ title: 'Consult a Pharmacist', url: '/customer/consultations' });
  }

  return {
    reply: parts.join('\n\n'),
    suggested_links: links.slice(0, 3),
    locked_product_ids: [],
    lock_reasons: {}
  };
}

/**
 * Calls the Google Gemini API and returns parsed { reply, suggested_links, locked_product_ids, lock_reasons }.
 */
async function callGeminiApi(userMessage, matchedProducts, patientCtx, existingLocks) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server/.env');
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const patientSummary = `\n\nPatient Profile Context:\n- Name: ${patientCtx.full_name}\n- Age: ${
    patientCtx.age !== null ? patientCtx.age : 'Unknown'
  }\n- Gender: ${patientCtx.gender || 'Unknown'}\n- Blood Group: ${
    patientCtx.blood_group || 'Unknown'
  }\n- Health Notes (allergies/conditions): ${
    patientCtx.health_notes || 'None entered'
  }\n- Latest Diastolic BP: ${
    patientCtx.latest_assessment?.diastolic_bp ? `${patientCtx.latest_assessment.diastolic_bp} mmHg` : 'Not recorded'
  }\n- Currently Locked Products: ${
    existingLocks.length > 0
      ? existingLocks.map((l) => `${l.product_name} (ID ${l.product_id}): ${l.reason}`).join('; ')
      : 'None'
  }`;

  const productContext =
    matchedProducts.length > 0
      ? `\n\nRelevant products currently in PharmaGo's catalog:\n${matchedProducts
          .map(
            (p) =>
              `- [ID: ${p.id}] ${p.name} (${p.brand || 'Generic'}, ${p.dosage_form || 'N/A'}, $${p.price}, ${
                p.prescription_required ? 'Prescription Required - remind user to add/upload prescription' : 'OTC'
              })`
          )
          .join('\n')}`
      : '';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: `${userMessage}${patientSummary}${productContext}` }]
        }
      ],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 700,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Gemini API HTTP ${response.status}: ${errBody}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

  if (!rawText) {
    throw new Error('Gemini API returned an empty response.');
  }

  try {
    const parsed = JSON.parse(rawText);
    return {
      reply: parsed.reply || rawText,
      suggested_links: Array.isArray(parsed.suggested_links) ? parsed.suggested_links : [],
      locked_product_ids: Array.isArray(parsed.locked_product_ids) ? parsed.locked_product_ids : [],
      lock_reasons: parsed.lock_reasons && typeof parsed.lock_reasons === 'object' ? parsed.lock_reasons : {}
    };
  } catch {
    return {
      reply: rawText,
      suggested_links: [],
      locked_product_ids: [],
      lock_reasons: {}
    };
  }
}

// AI Pharmacy Assistant Chat Endpoint (Powered by Gemini API + Clinical Safety Locking)
export const chatWithAiAssistant = async (req, res) => {
  try {
    const userId = req.user.id;
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
    }

    const trimmedMsg = message.trim();

    // Ensure profile-based safety locks are up to date
    await syncProfileProductLocks(userId);
    const [patientCtx, existingLocks, matchedProducts] = await Promise.all([
      getPatientClinicalContext(userId),
      getLockedProductsForUser(userId),
      findRelatedProducts(trimmedMsg)
    ]);

    let aiResult;
    try {
      aiResult = await callGeminiApi(trimmedMsg, matchedProducts, patientCtx, existingLocks);
    } catch (geminiErr) {
      console.warn('Gemini API fallback triggered:', geminiErr.message);
      aiResult = buildFallbackAiResponse(trimmedMsg, matchedProducts, patientCtx, existingLocks);
    }

    // Persist any new product locks decided by Gemini
    const newlyLocked = await saveAiChatProductLocks(
      userId,
      aiResult.locked_product_ids,
      aiResult.lock_reasons
    );

    const allLocks = await getLockedProductsForUser(userId);
    const lockMap = new Map(allLocks.map((l) => [l.product_id, l.reason]));

    // Ensure prescription reminder is appended if Rx products matched and AI forgot to mention it
    const hasRxMatch = matchedProducts.some((p) => Boolean(p.prescription_required));
    let finalReply = aiResult.reply;
    if (hasRxMatch && !/prescription/i.test(finalReply)) {
      finalReply += '\n\nNote: One or more of these medicines require a doctor\'s prescription. Please add your prescription at checkout before placing your order.';
    }

    const suggestedLinks = Array.isArray(aiResult.suggested_links) ? [...aiResult.suggested_links] : [];
    if (hasRxMatch && !suggestedLinks.some((l) => l.url === '/customer/cart')) {
      suggestedLinks.push({ title: 'Cart & Upload Prescription', url: '/customer/cart' });
    }

    const enrichedProducts = matchedProducts.map((p) => ({
      ...p,
      is_locked: lockMap.has(p.id),
      lock_reason: lockMap.get(p.id) || null
    }));

    res.json({
      success: true,
      data: {
        reply: finalReply,
        suggested_links: suggestedLinks.slice(0, 3),
        related_products: enrichedProducts,
        newly_locked_products: newlyLocked,
        has_prescription_items: hasRxMatch,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('AI Assistant Error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to process AI assistant request right now. Please try again or consult a pharmacist.'
    });
  }
};

// Get AI-locked products for the current customer
export const getMyLockedProducts = async (req, res) => {
  try {
    const userId = req.user.id;
    const locks = await syncProfileProductLocks(userId);
    res.json({ success: true, data: locks });
  } catch (error) {
    console.error('Error fetching locked products:', error);
    res.status(500).json({ success: false, message: 'Failed to load locked products.' });
  }
};
