"use client";

import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Settings,
  ShieldCheck,
  Store,
  BoxIcon,
  QrCode,
} from "lucide-react";
import PanelSidebar, { type PanelMenuItem } from "@/components/PanelSidebar";

const menuItems: PanelMenuItem[] = [
  { name: "Ringkasan", icon: <LayoutDashboard size={20} />, href: "/admin" },
  { name: "Daftar Pengguna", icon: <Users size={20} />, href: "/admin/users" },
  { name: "Daftar Produk", icon: <BoxIcon size={20} />, href: "/admin/products" },
  { name: "Daftar Toko", icon: <Store size={20} />, href: "/admin/toko" },
  {
    name: "Kurasi Produk",
    icon: <ShoppingBag size={20} />,
    href: "/admin/kurasi-products",
  },
  {
    name: "Kurasi Toko",
    icon: <ShieldCheck size={20} />,
    href: "/admin/kurasi-toko",
  },
  {
    name: "Template Promosi",
    icon: <QrCode size={20} />,
    href: "/admin/promosi",
  },
  {
    name: "Konfigurasi",
    icon: <Settings size={20} />,
    href: "/admin/konfigurasi",
  },
];

const Sidebar = () => <PanelSidebar label="Panel admin" items={menuItems} />;

export default Sidebar;
