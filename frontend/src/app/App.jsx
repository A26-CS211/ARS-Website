import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import Admin from "../pages/Admin.jsx";
import Cart from "../pages/Cart.jsx";
import Catalog from "../pages/Catalog.jsx";
import Checkout from "../pages/Checkout.jsx";
import Consultation from "../pages/Consultation.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import Home from "../pages/Home.jsx";
import Invoice from "../pages/Invoice.jsx";
import Login from "../pages/account/Login.jsx";
import NotFound from "../pages/NotFound.jsx";
import Orders from "../pages/Orders.jsx";
import Payment from "../pages/Payment.jsx";
import Profile from "../pages/Profile.jsx";
import Register from "../pages/account/Register.jsx";
import Slicing from "../pages/Slicing.jsx";
import Ticket from "../pages/Ticket.jsx";
import UserManagement from "../pages/UserManagement.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/konsultasi" element={<Consultation />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/catalog" element={<Catalog />} />

      {/* Protected routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/slicing" element={<ProtectedRoute><Slicing /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
      <Route path="/ticket" element={<ProtectedRoute><Ticket /></ProtectedRoute>} />
      <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      <Route path="/invoice" element={<ProtectedRoute><Invoice /></ProtectedRoute>} />
      <Route path="/payment/:invoiceId" element={<ProtectedRoute><Payment /></ProtectedRoute>} />

      {/* Admin only */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />

      {/* Superadmin only */}
      <Route path="/users" element={<ProtectedRoute superAdminOnly><UserManagement /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
