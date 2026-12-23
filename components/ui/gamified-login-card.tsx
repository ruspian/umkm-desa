"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError, FormLink, FormFrame } from "@/components/halaman-form/FormFrame";
import { LoginAction } from "@/lib/action";
import { loginSchema } from "@/lib/zod";

export default function GamifiedLoginCard() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [success, setSuccess] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();
  const [error, setError] = React.useState("");

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();

    const validation = loginSchema.safeParse({ email, password });
    if (!validation.success) {
      setError(validation.error.issues[0].message);
      return;
    }

    startTransition(async () => {
      setError("");

      const result = await LoginAction({ email, password });

      if (result?.success === false) {
        setError(result.message);
        return;
      }

      setSuccess(true);
      window.location.href = "/";
    });
  };

  return (
    <FormFrame
      title="Masuk"
      description="Kelola toko dan produkmu dari satu tempat."
      footer={
        <>
          Belum punya akun? <FormLink href="/register">Daftar</FormLink>
        </>
      }
    >
      <form onSubmit={handleLogin} className="flex flex-col gap-4" noValidate>
        {error && <FormError message={error} />}

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="kamu@contoh.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <Label htmlFor="password">Password</Label>
            <FormLink href="/lupa-password">
              <span className="text-xs">Lupa password?</span>
            </FormLink>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-2 w-full"
          disabled={isPending || success}
        >
          {success ? "Berhasil, mengalihkan..." : isPending ? "Memeriksa..." : "Masuk"}
        </Button>
      </form>
    </FormFrame>
  );
}
