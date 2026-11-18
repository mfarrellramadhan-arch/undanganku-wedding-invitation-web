"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";

async function getOwnedEvent(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: event, error } = await supabase
    .from("events")
    .select("id, couple_name, title")
    .eq("created_by", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !event) throw new Error("Event yang dikelola tidak ditemukan.");
  return { user, event };
}

export async function createGuest(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const { event } = await getOwnedEvent(supabase);

  const displayName = String(formData.get("displayName") ?? "").trim();
  const groupName = String(formData.get("groupName") ?? "").trim() || null;
  const phone = String(formData.get("phone") ?? "").trim() || null;

  if (!displayName || displayName.length > 100) throw new Error("Nama tamu harus diisi (maks. 100 karakter).");
  if (phone && !/^\+?[0-9\s()-]{8,20}$/.test(phone)) throw new Error("Nomor WhatsApp tidak valid.");

  const slugBase = displayName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "tamu";
  const slug = `${slugBase}-${crypto.randomUUID().slice(0, 8)}`;

  const { error } = await supabase.from("guests").insert({
    event_id: event.id,
    display_name: displayName,
    slug,
    group_name: groupName,
    phone,
    max_guest_count: 1,
  });

  if (error) throw new Error("Gagal menambahkan tamu.");
  revalidatePath("/admin/dashboard");
}

export async function setGuestActive(guestId: string, isActive: boolean) {
  const supabase = await createSupabaseServerClient();
  const { event } = await getOwnedEvent(supabase);
  const { error } = await supabase.from("guests").update({ is_active: isActive }).eq("id", guestId).eq("event_id", event.id);
  if (error) throw new Error("Gagal memperbarui status tamu.");
  revalidatePath("/admin/dashboard");
}

export async function deleteGuest(guestId: string) {
  const supabase = await createSupabaseServerClient();
  const { event } = await getOwnedEvent(supabase);
  const { error } = await supabase.from("guests").delete().eq("id", guestId).eq("event_id", event.id);
  if (error) throw new Error("Gagal menghapus tamu.");
  revalidatePath("/admin/dashboard");
}

export async function moderateMessage(messageId: string, status: "approved" | "rejected") {
  const supabase = await createSupabaseServerClient();
  const { user, event } = await getOwnedEvent(supabase);
  const { error } = await supabase
    .from("guest_messages")
    .update({ moderation_status: status, moderated_by: user.id, moderated_at: new Date().toISOString() })
    .eq("id", messageId)
    .eq("event_id", event.id);
  if (error) throw new Error("Gagal memodifikasi ucapan.");
  revalidatePath("/admin/dashboard");
}

export async function deleteMessage(messageId: string) {
  const supabase = await createSupabaseServerClient();
  const { event } = await getOwnedEvent(supabase);
  const { error } = await supabase.from("guest_messages").delete().eq("id", messageId).eq("event_id", event.id);
  if (error) throw new Error("Gagal menghapus ucapan.");
  revalidatePath("/admin/dashboard");
}

export async function logoutAdmin() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
