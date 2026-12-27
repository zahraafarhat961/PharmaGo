import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layout & Reusable
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Role 1: Public Pages
import Home from './roles/public/Home';
import AboutUs from './roles/public/AboutUs';
import Services from './roles/public/Services';
import Branches from './roles/public/Branches';
import ContactUs from './roles/public/ContactUs';
import BrowseProducts from './roles/public/BrowseProducts';
import OrderOnline from './roles/public/OrderOnline';
import Login from './roles/public/Login';
import SignUp from './roles/public/SignUp';

// Role 2: Customer Pages
import CustomerLayout from './roles/customer/CustomerLayout';
import CustomerDashboard from './roles/customer/CustomerDashboard';
import CartCheckout from './roles/customer/CartCheckout';
import MyOrders from './roles/customer/MyOrders';
import PersonalProfile from './roles/customer/PersonalProfile';
import CheckYourHealth from './roles/customer/CheckYourHealth';
import MedicineComparison from './roles/customer/MedicineComparison';
import AiPharmacyAssistant from './roles/customer/AiPharmacyAssistant';
import RefillReminders from './roles/customer/RefillReminders';
import PharmacistConsultation from './roles/customer/PharmacistConsultation';

// Role 3: Pharmacist / Admin Pages
import AdminLayout from './roles/pharmacist_admin/AdminLayout';
import AdminDashboard from './roles/pharmacist_admin/AdminDashboard';
import ProductManagement from './roles/pharmacist_admin/ProductManagement';
import InventoryExpiryManagement from './roles/pharmacist_admin/InventoryExpiryManagement';
import OrderManagement from './roles/pharmacist_admin/OrderManagement';
import PrescriptionReview from './roles/pharmacist_admin/PrescriptionReview';
import CustomerManagement from './roles/pharmacist_admin/CustomerManagement';
import HealthAssessmentManagement from './roles/pharmacist_admin/HealthAssessmentManagement';
import PriceComparisonManagement from './roles/pharmacist_admin/PriceComparisonManagement';
import AiChatbotManagement from './roles/pharmacist_admin/AiChatbotManagement';
import RefillReminderManagement from './roles/pharmacist_admin/RefillReminderManagement';
import ConsultationManagement from './roles/pharmacist_admin/ConsultationManagement';
import WebsiteContentManagement from './roles/pharmacist_admin/WebsiteContentManagement';
import ReportsAnalytics from './roles/pharmacist_admin/ReportsAnalytics';
import BranchManagement from './roles/pharmacist_admin/BranchManagement';

function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />

      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/services" element={<Services />} />
          <Route path="/branches" element={<Navigate to="/order-online" replace />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/order-online" element={<OrderOnline />} />
          <Route path="/products" element={<BrowseProducts />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Customer Protected Routes */}
          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/customer/dashboard" replace />} />
            <Route path="dashboard" element={<CustomerDashboard />} />
            <Route path="cart" element={<CartCheckout />} />
            <Route path="orders" element={<MyOrders />} />
            <Route path="profile" element={<PersonalProfile />} />
            <Route path="health-check" element={<CheckYourHealth />} />
            <Route path="comparison" element={<MedicineComparison />} />
            <Route path="ai-assistant" element={<AiPharmacyAssistant />} />
            <Route path="refills" element={<RefillReminders />} />
            <Route path="consultations" element={<PharmacistConsultation />} />
          </Route>

          {/* Pharmacist & Admin Protected Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin', 'pharmacist']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="inventory" element={<InventoryExpiryManagement />} />
            <Route path="orders" element={<OrderManagement />} />
            <Route path="prescriptions" element={<PrescriptionReview />} />
            <Route path="customers" element={<CustomerManagement />} />
            <Route path="health-content" element={<HealthAssessmentManagement />} />
            <Route path="comparisons" element={<PriceComparisonManagement />} />
            <Route path="ai-chatbot" element={<AiChatbotManagement />} />
            <Route path="refills" element={<RefillReminderManagement />} />
            <Route path="consultations" element={<ConsultationManagement />} />
            <Route path="content" element={<WebsiteContentManagement />} />
            <Route path="reports" element={<ReportsAnalytics />} />
            <Route path="branches" element={<BranchManagement />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
