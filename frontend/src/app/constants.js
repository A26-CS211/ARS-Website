import {
  Box,
  ClipboardCheck,
  FileText,
  Layers3,
  MessageCircle,
  Package,
  Server,
  Settings2,
  ShoppingCart,
} from "lucide-react";

export const WHATSAPP_URL = "https://wa.me/6281250887490";

export const NAV_ITEMS = [
  { to: "/", label: "Beranda", icon: Box },
  { to: "/catalog", label: "Katalog Jasa", icon: Server },
  { to: "/slicing", label: "3D Slicing Studio", icon: Layers3 },
  { to: "/cart", label: "Keranjang", icon: ShoppingCart },
  { to: "/konsultasi", label: "Konsultasi AI", icon: MessageCircle },
  { to: "/orders", label: "Riwayat Order", icon: Package },
  { to: "/ticket", label: "Tiket Teknisi", icon: ClipboardCheck },
  { to: "/invoice", label: "Faktur & Invoice", icon: FileText },
  { to: "/admin", label: "Admin Hub", icon: Settings2 },
];
