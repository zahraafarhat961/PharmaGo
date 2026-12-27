import { Router } from 'express';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { getAdminDashboardStats } from '../../controllers/admin/adminDashboardController.js';
import {
  getAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllCategories,
  createCategory
} from '../../controllers/admin/adminProductController.js';
import {
  getInventoryList,
  addInventoryBatch,
  updateInventoryItem,
  deleteInventoryItem
} from '../../controllers/admin/adminInventoryController.js';
import {
  getAllOrdersAdmin,
  getAdminOrderDetails,
  updateOrderStatus
} from '../../controllers/admin/adminOrderController.js';
import {
  getAllPrescriptions,
  reviewPrescription
} from '../../controllers/admin/adminPrescriptionController.js';
import {
  getAllCustomers,
  getCustomerDetailsAdmin,
  toggleCustomerStatus
} from '../../controllers/admin/adminCustomerController.js';
import {
  getAllQuestionsAdmin,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getAllComparisonsAdmin,
  createComparison,
  deleteComparison,
  getAllAiKnowledge,
  createAiKnowledge,
  updateAiKnowledge,
  deleteAiKnowledge,
  getAllRefillsAdmin,
  updateRefillStatusAdmin,
  getAllConsultationsAdmin,
  replyToConsultation,
  getAllBranchesAdmin,
  createBranch,
  updateBranch,
  deleteBranch,
  getAllServicesAdmin,
  createService,
  updateService,
  deleteService,
  getAllContactMessages,
  replyContactMessage
} from '../../controllers/admin/adminContentManagementController.js';
import { getPharmacyReports } from '../../controllers/admin/adminReportsController.js';

const router = Router();

// Protect all admin/pharmacist endpoints
router.use(authenticateToken);
router.use(requireRole('admin', 'pharmacist'));

// 1. Dashboard Overview
router.get('/dashboard-stats', getAdminDashboardStats);

// 2. Products & Categories Management
router.get('/products', getAllProductsAdmin);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.get('/categories', getAllCategories);
router.post('/categories', createCategory);

// 3. Inventory & Expiry Management
router.get('/inventory', getInventoryList);
router.post('/inventory', addInventoryBatch);
router.put('/inventory/:id', updateInventoryItem);
router.delete('/inventory/:id', deleteInventoryItem);

// 4. Order Management
router.get('/orders', getAllOrdersAdmin);
router.get('/orders/:id', getAdminOrderDetails);
router.put('/orders/:id/status', updateOrderStatus);

// 5. Prescription Review & Approval
router.get('/prescriptions', getAllPrescriptions);
router.put('/prescriptions/:id/review', reviewPrescription);

// 6. Customer Management
router.get('/customers', getAllCustomers);
router.get('/customers/:id', getCustomerDetailsAdmin);
router.put('/customers/:id/status', toggleCustomerStatus);

// 7. Health Assessment Content Management
router.get('/health/questions', getAllQuestionsAdmin);
router.post('/health/questions', createQuestion);
router.put('/health/questions/:id', updateQuestion);
router.delete('/health/questions/:id', deleteQuestion);

// 8. Price & Product Comparison Management
router.get('/comparisons', getAllComparisonsAdmin);
router.post('/comparisons', createComparison);
router.delete('/comparisons/:id', deleteComparison);

// 9. AI Chatbot Management
router.get('/ai/knowledge', getAllAiKnowledge);
router.post('/ai/knowledge', createAiKnowledge);
router.put('/ai/knowledge/:id', updateAiKnowledge);
router.delete('/ai/knowledge/:id', deleteAiKnowledge);

// 10. Refill Reminder Management
router.get('/refills', getAllRefillsAdmin);
router.put('/refills/:id/status', updateRefillStatusAdmin);

// 11. Consultation & Messaging Management
router.get('/consultations', getAllConsultationsAdmin);
router.put('/consultations/:id/reply', replyToConsultation);

// 12. Branch Management
router.get('/branches', getAllBranchesAdmin);
router.post('/branches', createBranch);
router.put('/branches/:id', updateBranch);
router.delete('/branches/:id', deleteBranch);

// 13. Services & Website Content Management
router.get('/services', getAllServicesAdmin);
router.post('/services', createService);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);
router.get('/messages', getAllContactMessages);
router.put('/messages/:id/reply', replyContactMessage);

// 14. Reports & Analytics
router.get('/reports', getPharmacyReports);

export default router;
