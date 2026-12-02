import { Route, Routes } from "react-router-dom";
import Admin from "../pages/Admin.jsx";
import Checkout from "../pages/Checkout.jsx";
import Consultation from "../pages/Consultation.jsx";
import Home from "../pages/Home.jsx";
import Invoice from "../pages/Invoice.jsx";
import Login from "../pages/account/Login.jsx";
import NotFound from "../pages/NotFound.jsx";
import Orders from "../pages/Orders.jsx";
import Register from "../pages/account/Register.jsx";
import Slicing from "../pages/Slicing.jsx";
import Ticket from "../pages/Ticket.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/slicing" element={<Slicing />} />
      <Route path="/konsultasi" element={<Consultation />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/ticket" element={<Ticket />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/invoice" element={<Invoice />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
