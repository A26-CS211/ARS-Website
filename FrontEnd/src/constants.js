import {
  Box,
  ClipboardCheck,
  FileText,
  Layers3,
  MessageCircle,
  Package,
  Settings2,
  ShoppingCart,
} from "lucide-react";

export const WHATSAPP_URL = "https://wa.me/6287840714411";

export const NAV_ITEMS = [
  { to: "/", label: "Beranda", icon: Box },
  { to: "/slicing", label: "3D Slicing Studio", icon: Layers3 },
  { to: "/konsultasi", label: "Konsultasi AI", icon: MessageCircle },
  { to: "/orders", label: "Riwayat Order", icon: Package },
  { to: "/ticket", label: "Tiket Teknisi", icon: ClipboardCheck },
  { to: "/checkout", label: "Checkout", icon: ShoppingCart },
  { to: "/invoice", label: "Faktur & Invoice", icon: FileText },
  { to: "/admin", label: "Admin Hub", icon: Settings2 },
];
