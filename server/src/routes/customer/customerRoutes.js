import { Router } from 'express';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { upload } from '../../middleware/upload.js';
import {
  getCustomerProfile,
  updateCustomerProfile,
  getCustomerDashboardSummary
} from '../../controllers/customer/customerProfileController.js';
import {
  createOrder,
  getMyOrders,
  getOrderDetails
} from '../../controllers/customer/customerOrderController.js';
import {
  getHealthQuestions,
  submitHealthAssessment,
  getMyHealthAssessments
} from '../../controllers/customer/healthAssessmentController.js';
import { getMedicineComparisons } from '../../controllers/customer/comparisonController.js';
import {
  chatWithAiAssistant,
  getMyLockedProducts
} from '../../controllers/customer/aiAssistantController.js';
import {
  getMyRefillReminders,
  createRefillReminder,
  updateRefillReminder,
  deleteRefillReminder
} from '../../controllers/customer/refillController.js';
import {
  getMyConsultations,
  submitConsultation,
  getConsultationById
} from '../../controllers/customer/consultationController.js';

const router = Router();

// Protect all customer routes with JWT authentication
router.use(authenticateToken);

// 1. Customer Dashboard Summary & Profile
router.get('/dashboard-summary', getCustomerDashboardSummary);
router.get('/profile', getCustomerProfile);
router.put('/profile', updateCustomerProfile);

// 2. Orders & Checkout (supports prescription file upload)
router.post('/orders', upload.single('prescription_file'), createOrder);
router.get('/orders', getMyOrders);
router.get('/orders/:id', getOrderDetails);

// 3. Check Your Health (Assessment & Calculators)
router.get('/health/questions', getHealthQuestions);
router.post('/health/assessments', submitHealthAssessment);
router.get('/health/assessments', getMyHealthAssessments);

// 4. Medicine Price Comparison
router.get('/comparisons', getMedicineComparisons);

// 5. AI Pharmacy Assistant
router.post('/ai/chat', chatWithAiAssistant);
router.get('/locked-products', getMyLockedProducts);

// 6. Medication Refill Reminders
router.get('/refills', getMyRefillReminders);
router.post('/refills', createRefillReminder);
router.put('/refills/:id', updateRefillReminder);
router.delete('/refills/:id', deleteRefillReminder);

// 7. Pharmacist Consultations
router.get('/consultations', getMyConsultations);
router.post('/consultations', submitConsultation);
router.get('/consultations/:id', getConsultationById);

export default router;
