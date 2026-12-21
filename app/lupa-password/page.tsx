import type { Metadata } from "next";
import LupaPasswordClient from "@/components/LupaPasswordClient";

export const metadata: Metadata = {
  title: "Lupa Password",
  robots: { index: false },
};

const LupaPasswordPage = () => <LupaPasswordClient />;

export default LupaPasswordPage;
