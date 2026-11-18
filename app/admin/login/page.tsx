"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      const code = signInError.code ?? "";
      const message = signInError.message ?? "";

      if (code === "email_not_confirmed" || message.toLowerCase().includes("email not confirmed")) {
        setError("Email belum dikonfirmasi. Konfirmasi lewat tautan di email, atau aktifkan Auto Confirm di Supabase.");
      } else if (code === "invalid_credentials" || message.toLowerCase().includes("invalid login credentials")) {
        setError("Email atau kata sandi salah. Periksa kembali, atau reset password di Supabase.");
      } else if (signInError.status === 404 || message.includes("Invalid path")) {
        setError("Konfigurasi Supabase salah: NEXT_PUBLIC_SUPABASE_URL harus berupa alamat project tanpa /rest/v1.");
      } else {
        setError(message || "Gagal masuk. Coba lagi.");
      }

      setLoading(false);
      return;
    }

    router.replace(searchParams.get("next")?.startsWith("/admin") ? searchParams.get("next")! : "/admin/dashboard");
    router.refresh();
  }

  return (
    <main className="admin-login-shell">
      <section className="admin-login-card" aria-labelledby="login-title">
        <div className="admin-brand-mark" aria-hidden="true">R<span>&amp;</span>N</div>
        <p className="admin-eyebrow">PANEL PENGELOLA</p>
        <h1 id="login-title">Masuk Admin</h1>
        <p className="admin-login-copy">Kelola undangan, tamu, dan ucapan pernikahan.</p>

        <form onSubmit={handleSubmit} className="admin-login-form">
          <label>
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
          </label>
          <label>
            Kata Sandi
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
          </label>
          {error ? <p className="admin-error" role="alert">{error}</p> : null}
          <button type="submit" disabled={loading}>{loading ? "Memproses..." : "Masuk ke Dashboard"}</button>
        </form>
      </section>
    </main>
  );
}
