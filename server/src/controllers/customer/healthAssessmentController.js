import { query } from '../../config/db.js';
import { syncProfileProductLocks } from '../../utils/clinicalSafety.js';

// Default application health screening questionnaire
const DEFAULT_HEALTH_QUESTIONS = [
  {
    id: 1,
    category: 'General',
    question_text: 'How often do you engage in moderate physical exercise per week?',
    risk_weight: 2,
    options: [
      { text: 'More than 150 minutes', score: 0, risk_flag: 'Low' },
      { text: '60 to 150 minutes', score: 1, risk_flag: 'Low' },
      { text: 'Less than 60 minutes', score: 2, risk_flag: 'Moderate' },
      { text: 'Sedentary / Almost none', score: 3, risk_flag: 'High' }
    ]
  },
  {
    id: 2,
    category: 'Cardiovascular',
    question_text: 'Do you have a personal or family history of high blood pressure or heart disease?',
    risk_weight: 3,
    options: [
      { text: 'No history', score: 0, risk_flag: 'Low' },
      { text: 'One grandparent or distant relative', score: 1, risk_flag: 'Low' },
      { text: 'Direct parent or sibling', score: 2, risk_flag: 'Moderate' },
      { text: 'Yes, diagnosed myself', score: 4, risk_flag: 'High' }
    ]
  },
  {
    id: 3,
    category: 'General',
    question_text: 'How many hours of quality sleep do you average per night?',
    risk_weight: 1,
    options: [
      { text: '7 to 9 hours', score: 0, risk_flag: 'Low' },
      { text: '6 to 7 hours', score: 1, risk_flag: 'Low' },
      { text: '5 to 6 hours', score: 2, risk_flag: 'Moderate' },
      { text: 'Less than 5 hours regularly', score: 3, risk_flag: 'High' }
    ]
  }
];

// Get active health assessment screening questions
export const getHealthQuestions = async (req, res) => {
  try {
    res.json({ success: true, data: DEFAULT_HEALTH_QUESTIONS });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch health questions.' });
  }
};

// Calculate & Submit Health Assessment
export const submitHealthAssessment = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      height_cm,
      weight_kg,
      diastolic_bp,
      answers // array of { question_id, score }
    } = req.body;

    const parsedAnswers = typeof answers === 'string' ? JSON.parse(answers) : (answers || []);

    // 1. Calculate BMI
    let bmiScore = null;
    let bmiCategory = 'Unknown';
    if (height_cm && weight_kg && Number(height_cm) > 0 && Number(weight_kg) > 0) {
      const heightM = Number(height_cm) / 100;
      bmiScore = Number((Number(weight_kg) / (heightM * heightM)).toFixed(2));
      if (bmiScore < 18.5) bmiCategory = 'Underweight';
      else if (bmiScore < 25.0) bmiCategory = 'Normal weight';
      else if (bmiScore < 30.0) bmiCategory = 'Overweight';
      else bmiCategory = 'Obesity';
    }

    // 2. Evaluate Diastolic Blood Pressure (Low < 60, Normal 60-79, High >= 80)
    let diaRiskScore = 0;
    let bpStatus = 'Normal';
    const dia = Number(diastolic_bp);
    if (!Number.isNaN(dia) && dia > 0) {
      if (dia < 60) {
        bpStatus = 'Low';
        diaRiskScore = 2;
      } else if (dia < 80) {
        bpStatus = 'Normal';
        diaRiskScore = 0;
      } else if (dia <= 89) {
        bpStatus = 'High';
        diaRiskScore = 2;
      } else {
        bpStatus = 'High';
        diaRiskScore = 3;
      }
    }

    // 3. Calculate Risk Score from questionnaire
    let questionScore = 0;
    parsedAnswers.forEach(ans => {
      questionScore += (Number(ans.score) || 0);
    });

    const totalRiskScore = (bmiScore >= 30 ? 3 : bmiScore >= 25 ? 1 : 0) + diaRiskScore + questionScore;

    const todayDate = new Date().toISOString().split('T')[0];

    // 4. Save into health_assessments table
    // (removed risk_level, recommendations, assessment_type, systolic_bp, blood_glucose_mg_dl; added date)
    const result = await query(
      `INSERT INTO health_assessments
       (user_id, height_cm, weight_kg, diastolic_bp, risk_score, date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        height_cm || null,
        weight_kg || null,
        diastolic_bp || null,
        totalRiskScore,
        todayDate
      ]
    );

    // Sync AI safety locks after recording new BP
    const lockedProducts = await syncProfileProductLocks(userId);

    const isAbnormalBp = bpStatus === 'High' || bpStatus === 'Low';
    let aiNotification = null;

    if (isAbnormalBp) {
      const isHigh = bpStatus === 'High';
      aiNotification = {
        bp_status: bpStatus,
        diastolic_bp: dia,
        title: isHigh
          ? `High Blood Pressure Alert (${dia} mmHg)`
          : `Low Blood Pressure Alert (${dia} mmHg)`,
        notification_message: isHigh
          ? `AI Health Notification Sent: Your diastolic blood pressure (${dia} mmHg) is HIGH (normal is 60–79 mmHg). Opening AI Assistant to assist you.`
          : `AI Health Notification Sent: Your diastolic blood pressure (${dia} mmHg) is LOW (normal is 60–79 mmHg). Opening AI Assistant to assist you.`,
        ai_chat_message: isHigh
          ? `Hello! I just received your health assessment notification: your diastolic blood pressure is ${dia} mmHg, which is HIGH (above the normal 60–79 mmHg range).\n\nPlease sit calmly, rest for 5–10 minutes, avoid caffeine or salty foods, and recheck your blood pressure. If you experience chest pain, severe headache, or shortness of breath, seek urgent medical care.\n\nNote: If you need prescription blood pressure medication, please add your doctor's prescription at checkout. Would you like me to check your current medications or connect you with a PharmaGo pharmacist?`
          : `Hello! I just received your health assessment notification: your diastolic blood pressure is ${dia} mmHg, which is LOW (below the normal 60–79 mmHg range).\n\nPlease sit or lie down safely, drink a glass of water, and avoid standing up too quickly. If you feel dizzy, faint, or unwell, please seek medical attention right away.\n\nWould you like me to review your profile medications (I have also locked any blood-pressure-lowering drugs if needed) or connect you with a PharmaGo pharmacist?`,
        suggested_links: [
          { title: 'Consult a Pharmacist', url: '/customer/consultations' },
          { title: 'Personal Profile', url: '/customer/profile' },
          { title: 'Browse Products', url: '/products' }
        ],
        locked_products: lockedProducts
      };
    }

    res.status(201).json({
      success: true,
      message: 'Health assessment completed successfully!',
      data: {
        id: result.insertId,
        height_cm,
        weight_kg,
        diastolic_bp,
        bp_status: bpStatus,
        is_abnormal_bp: isAbnormalBp,
        ai_notification: aiNotification,
        bmi_score: bmiScore,
        bmi_category: bmiCategory,
        risk_score: totalRiskScore,
        date: todayDate
      }
    });
  } catch (error) {
    console.error('Error submitting assessment:', error);
    res.status(500).json({ success: false, message: 'Failed to process health assessment.' });
  }
};

// Get past assessments for current customer
export const getMyHealthAssessments = async (req, res) => {
  try {
    const userId = req.user.id;
    const history = await query(
      'SELECT * FROM health_assessments WHERE user_id = ? ORDER BY id DESC',
      [userId]
    );

    const parsed = history.map(h => {
      let calcBmi = null;
      let calcCat = 'Normal';
      if (h.height_cm && h.weight_kg) {
        const hm = Number(h.height_cm) / 100;
        calcBmi = Number((Number(h.weight_kg) / (hm * hm)).toFixed(2));
        if (calcBmi < 18.5) calcCat = 'Underweight';
        else if (calcBmi < 25.0) calcCat = 'Normal weight';
        else if (calcBmi < 30.0) calcCat = 'Overweight';
        else calcCat = 'Obesity';
      }
      return {
        ...h,
        bmi_score: calcBmi,
        bmi_category: calcCat
      };
    });

    res.json({ success: true, data: parsed });
  } catch (error) {
    console.error('Error fetching assessments:', error);
    res.status(500).json({ success: false, message: 'Failed to load assessment history.' });
  }
};
