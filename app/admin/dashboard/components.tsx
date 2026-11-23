"use client";

import { useTransition } from "react";

import {
  createGuest,
  deleteGuest,
  deleteMessage,
  logoutAdmin,
  moderateMessage,
  setGuestActive,
} from "../actions";

export function GuestCreateForm() {
  return (
    <form action={createGuest} className="guest-create-form">
      <label>Nama Tamu<input name="displayName" placeholder="Contoh: Budi Santoso" required maxLength={100} /></label>
      <label>Kategori / Grup<input name="groupName" placeholder="Teman Kantor" maxLength={60} /></label>
      <label>Nomor WhatsApp (opsional)<input name="phone" type="tel" placeholder="62812..." /></label>
      <button type="submit">+ Tambah Tamu</button>
    </form>
  );
}

export function CopyButtons({ link, whatsapp }: { link: string; whatsapp: string }) {
  async function copy(text: string, label: "link" | "whatsapp") {
    try {
      await navigator.clipboard.writeText(text);
      const button = document.querySelector<HTMLButtonElement>(`[data-copy-kind="${label}"]`);
      if (button) {
        button.textContent = "Tersalin!";
        window.setTimeout(() => {
          button.textContent = label === "link" ? "Salin Link" : "Salin Teks WA";
        }, 1600);
      }
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  }

  return (
    <>
      <button type="button" className="copy-button" data-copy-kind="link" onClick={() => copy(link, "link")}>Salin Link</button>
      <button type="button" className="copy-button" data-copy-kind="whatsapp" onClick={() => copy(whatsapp, "whatsapp")}>Salin Teks WA</button>
    </>
  );
}

export function GuestActions({ guestId, isActive }: { guestId: string; isActive: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <>
      <form action={() => startTransition(() => setGuestActive(guestId, !isActive))}>
        <button type="submit" className="text-action" disabled={pending}>{isActive ? "Nonaktifkan" : "Aktifkan"}</button>
      </form>
      <form action={() => {
        if (window.confirm("Hapus tamu ini?")) startTransition(() => deleteGuest(guestId));
      }}>
        <button type="submit" className="text-action danger" disabled={pending}>Hapus</button>
      </form>
    </>
  );
}

export function MessageActions({ messageId }: { messageId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <>
      <form action={() => startTransition(() => moderateMessage(messageId, "approved"))}><button type="submit" disabled={pending}>Tampilkan</button></form>
      <form action={() => startTransition(() => moderateMessage(messageId, "rejected"))}><button type="submit" className="hide-action" disabled={pending}>Sembunyikan</button></form>
      <form action={() => {
        if (window.confirm("Hapus ucapan ini secara permanen?")) startTransition(() => deleteMessage(messageId));
      }}><button type="submit" className="delete-action" disabled={pending}>Hapus</button></form>
    </>
  );
}

export function LogoutButton() {
  return (
    <form action={logoutAdmin}><button type="submit" className="admin-logout">Keluar</button></form>
  );
}
