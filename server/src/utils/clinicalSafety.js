import { query } from '../config/db.js';

/**
 * Computes age in years from a date_of_birth value.
 */
function calculateAge(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

/**
 * Fetches patient profile and latest health assessment for clinical safety checks.
 */
export async function getPatientClinicalContext(userId) {
  const patients = await query(
    `SELECT p.full_name, p.date_of_birth, p.gender, p.blood_group, p.health_notes
     FROM patient p
     WHERE p.user_id = ?
     LIMIT 1`,
    [userId]
  );

  const assessments = await query(
    `SELECT diastolic_bp, risk_score, height_cm, weight_kg, date
     FROM health_assessments
     WHERE user_id = ?
     ORDER BY id DESC
     LIMIT 1`,
    [userId]
  );

  const profile = patients[0] || {};
  const latestAssessment = assessments[0] || null;
  const age = calculateAge(profile.date_of_birth);

  return {
    full_name: profile.full_name || 'Patient',
    age,
    gender: profile.gender || null,
    blood_group: profile.blood_group || null,
    health_notes: profile.health_notes || '',
    latest_assessment: latestAssessment
  };
}

/**
 * Evaluates a patient's profile and latest BP against active products
 * and returns a list of { product_id, product_name, reason }.
 */
export async function evaluateContraindications(userId) {
  const ctx = await getPatientClinicalContext(userId);
  const notes = (ctx.health_notes || '').toLowerCase();
  const latestBp = ctx.latest_assessment?.diastolic_bp ? Number(ctx.latest_assessment.diastolic_bp) : null;

  const products = await query('SELECT id, name FROM products WHERE is_active = 1');
  const locks = [];

  const addLockByPattern = (pattern, reason) => {
    for (const p of products) {
      if (pattern.test(p.name.toLowerCase())) {
        if (!locks.some((l) => l.product_id === p.id)) {
          locks.push({ product_id: p.id, product_name: p.name, reason });
        }
      }
    }
  };

  // 1. Penicillin / Beta-lactam allergy
  if (/(penicillin|amoxicillin|augmentin|beta.?lactam)\s*(allergy|allergic)|allergic\s+to\s+(penicillin|amoxicillin|augmentin)/i.test(notes)) {
    addLockByPattern(
      /(augmentin|amoxicillin)/,
      'Locked by AI: Penicillin/Amoxicillin allergy noted in your patient profile.'
    );
  }

  // 2. NSAID / Ibuprofen / Aspirin allergy or Stomach Ulcer / Bleeding / Kidney disease / Pregnancy
  if (/(nsaid|ibuprofen|advil|aspirin)\s*(allergy|allergic)|allergic\s+to\s+(nsaid|ibuprofen|advil|aspirin)/i.test(notes)) {
    addLockByPattern(
      /(advil|ibuprofen|aspirin)/,
      'Locked by AI: NSAID/Aspirin allergy noted in your patient profile.'
    );
  }

  if (/(stomach ulcer|peptic ulcer|gastric ulcer|gi bleed|gastrointestinal bleeding)/i.test(notes)) {
    addLockByPattern(
      /(advil|ibuprofen|aspirin)/,
      'Locked by AI: NSAIDs and Aspirin are contraindicated due to stomach ulcer/bleeding history in your profile.'
    );
  }

  // 3. High Blood Pressure (from profile notes or latest abnormal high BP >= 90)
  if (/(high blood pressure|hypertension|uncontrolled bp)/i.test(notes) || (latestBp !== null && latestBp >= 90)) {
    addLockByPattern(
      /(advil|ibuprofen)/,
      'Locked by AI: NSAIDs like Ibuprofen/Advil can raise blood pressure and are restricted for your hypertension/high BP.'
    );
  }

  // 4. Low Blood Pressure (Hypotension)
  if (/(low blood pressure|hypotension)/i.test(notes) || (latestBp !== null && latestBp < 60)) {
    addLockByPattern(
      /(amlodipine|lisinopril|losartan)/,
      'Locked by AI: Blood pressure-lowering medications are locked because your blood pressure is low.'
    );
  }

  // 5. Pregnancy
  if (/(pregnant|pregnancy|expecting)/i.test(notes)) {
    addLockByPattern(
      /(lipitor|atorva|lisinopril|losartan|advil|ibuprofen)/,
      'Locked by AI: Contraindicated during pregnancy based on your patient profile.'
    );
  }

  // 6. Liver disease / Paracetamol allergy
  if (/(liver disease|hepatic failure|cirrhosis|hepatitis)/i.test(notes)) {
    addLockByPattern(
      /(panadol|cetamol|paracetamol|lipitor|atorva)/,
      'Locked by AI: Restricted due to liver condition noted in your patient profile.'
    );
  }
  if (/(paracetamol|panadol|acetaminophen)\s*(allergy|allergic)|allergic\s+to\s+(paracetamol|panadol|acetaminophen)/i.test(notes)) {
    addLockByPattern(
      /(panadol|cetamol|paracetamol)/,
      'Locked by AI: Paracetamol allergy noted in your patient profile.'
    );
  }

  // 7. Severe Kidney disease
  if (/(kidney disease|renal failure|ckd|dialysis)/i.test(notes)) {
    addLockByPattern(
      /(metformin|advil|ibuprofen)/,
      'Locked by AI: Restricted due to kidney condition noted in your patient profile.'
    );
  }

  // 8. Asthma triggered by NSAIDs/Aspirin
  if (/(asthma)/i.test(notes)) {
    addLockByPattern(
      /(aspirin)/,
      'Locked by AI: Aspirin may trigger bronchospasm in patients with asthma.'
    );
  }

  // 9. Age < 16 -> Aspirin Reye's syndrome risk
  if (ctx.age !== null && ctx.age < 16) {
    addLockByPattern(
      /(aspirin)/,
      'Locked by AI: Aspirin is contraindicated for patients under 16 years old.'
    );
  }

  return locks;
}

/**
 * Syncs rule-based profile locks into `locked_products` for a user.
 * Preserves locks created directly during AI chat unless profile no longer conflicts.
 */
export async function syncProfileProductLocks(userId) {
  const evaluatedLocks = await evaluateContraindications(userId);

  // Remove previous Profile/AI-rule locks so updated profile notes can unlock cleared items
  await query(
    `DELETE FROM locked_products WHERE user_id = ? AND locked_by = 'AI Profile Safety'`,
    [userId]
  );

  for (const lock of evaluatedLocks) {
    await query(
      `INSERT INTO locked_products (user_id, product_id, reason, locked_by)
       VALUES (?, ?, ?, 'AI Profile Safety')
       ON DUPLICATE KEY UPDATE reason = VALUES(reason), locked_by = VALUES(locked_by)`,
      [userId, lock.product_id, lock.reason]
    );
  }

  return getLockedProductsForUser(userId);
}

/**
 * Persists AI-decided product locks from chat.
 */
export async function saveAiChatProductLocks(userId, productIds, lockReasons = {}) {
  if (!Array.isArray(productIds) || productIds.length === 0) return [];

  const saved = [];
  for (const rawId of productIds) {
    const productId = Number(rawId);
    if (!Number.isInteger(productId) || productId <= 0) continue;

    const existing = await query('SELECT id, name FROM products WHERE id = ? AND is_active = 1', [productId]);
    if (existing.length === 0) continue;

    const reason =
      lockReasons[String(productId)] ||
      lockReasons[productId] ||
      'Locked by PharmaGo AI Assistant based on your patient profile and clinical safety rules.';

    await query(
      `INSERT INTO locked_products (user_id, product_id, reason, locked_by)
       VALUES (?, ?, ?, 'AI Assistant')
       ON DUPLICATE KEY UPDATE reason = VALUES(reason), locked_by = VALUES(locked_by)`,
      [userId, productId, reason]
    );

    saved.push({
      product_id: productId,
      product_name: existing[0].name,
      reason
    });
  }
  return saved;
}

/**
 * Returns all currently locked products for a user.
 */
export async function getLockedProductsForUser(userId) {
  return query(
    `SELECT lp.id, lp.product_id, lp.reason, lp.locked_by, lp.created_at, p.name AS product_name
     FROM locked_products lp
     JOIN products p ON lp.product_id = p.id
     WHERE lp.user_id = ?`,
    [userId]
  );
}
