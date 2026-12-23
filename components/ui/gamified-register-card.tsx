"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError, FormLink, FormFrame } from "@/components/halaman-form/FormFrame";
import { RegisterAction } from "@/lib/action";
import { Register } from "@/types/register";

export default function GamifiedRegisterCard() {
  const [formData, setFormData] = React.useState<Register>({
    username: "",
    email: "",
    password: "",
  });
  const [success, setSuccess] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const router = useRouter();

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!formData.email || !formData.password || !formData.username || loading)
      return;

    try {
      setLoading(true);
      setError("");

      const result = await RegisterAction(formData);

      if (!result?.success) {
        setError(result?.message || "Terjadi kesalahan!");
        setLoading(false);
        return;
      }

      setSuccess(true);
      router.push("/login");
    } catch (error) {
      console.error("Registrasi Error:", error);
      setError("Terjadi kesalahan koneksi.");
      setLoading(false);
    }
  };

  return (
    <FormFrame
      title="Daftar"
      description="Buka tokomu di sini dan terima pesanan lewat WhatsApp."
      footer={
        <>
          Sudah punya akun? <FormLink href="/login">Masuk</FormLink>
        </>
      }
    >
      <form onSubmit={handleRegister} className="flex flex-col gap-4">
        {error && <FormError message={error} />}

        <div>
          <Label htmlFor="username">Nama</Label>
          <Input
            id="username"
            type="text"
            autoComplete="name"
            placeholder="Nama kamu"
            value={formData.username}
            onChange={(e) => handleInputChange("username", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="kamu@contoh.id"
            value={formData.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimal 8 karakter dan ada angka"
            value={formData.password}
            onChange={(e) => handleInputChange("password", e.target.value)}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-2 w-full"
          disabled={loading || success}
        >
          {success ? "Berhasil, mengalihkan..." : loading ? "Mendaftarkan..." : "Daftar"}
        </Button>
      </form>
    </FormFrame>
  );
}
