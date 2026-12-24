import type { Metadata } from "next";
import LupaPasswordClient from "@/components/LupaPasswordClient";
import { isMailConfigured } from "@/lib/mail";

export const metadata: Metadata = {
  title: "Lupa Password",
  robots: { index: false },
};

const LupaPasswordPage = () => (
  <LupaPasswordClient mailEnabled={isMailConfigured()} />
);

export default LupaPasswordPage;
