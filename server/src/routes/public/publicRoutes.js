import { Router } from 'express';
import { register, login, getMe } from '../../controllers/public/authController.js';
import {
  getCategories,
  getProducts,
  getProductById,
  getBranches,
  getServices,
  submitContactMessage
} from '../../controllers/public/publicDataController.js';
import { authenticateToken } from '../../middleware/auth.js';

const router = Router();

// Auth routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', authenticateToken, getMe);

// Catalog & Info routes
router.get('/categories', getCategories);
router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.get('/branches', getBranches);
router.get('/services', getServices);
router.post('/contact', submitContactMessage);

export default router;
