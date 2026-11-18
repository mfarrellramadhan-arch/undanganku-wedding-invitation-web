import { NextResponse } from "next/server";

import { createSupabaseAdminClient } from "../../../lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createSupabaseAdminClient();
    const event = await supabase.from("events").select("id").eq("slug", "raka-nadya").eq("is_published", true).maybeSingle();
    if (!event.data || event.error) return NextResponse.json({ messages: [] });

    const messages = await supabase
      .from("guest_messages")
      .select("id, sender_name, message, created_at, guest_id")
      .eq("event_id", event.data.id)
      .eq("moderation_status", "approved")
      .order("created_at", { ascending: false })
      .limit(50);

    if (messages.error) return NextResponse.json({ error: "Gagal memuat ucapan." }, { status: 500 });

    const guestIds = messages.data.map((item) => item.guest_id).filter((id): id is string => Boolean(id));
    let rsvpByGuest: Record<string, { status: string; guest_count: number }> = {};
    if (guestIds.length) {
      const rsvps = await supabase.from("rsvps").select("guest_id,status,guest_count").in("guest_id", guestIds);
      if (!rsvps.error) {
        rsvpByGuest = Object.fromEntries(rsvps.data.map((rsvp) => [rsvp.guest_id, rsvp]));
      }
    }

    return NextResponse.json({
      messages: messages.data.map((item) => ({
        id: item.id,
        senderName: item.sender_name,
        message: item.message,
        createdAt: item.created_at,
        attendanceStatus: rsvpByGuest[item.guest_id]?.status || "maybe",
        guestCount: rsvpByGuest[item.guest_id]?.guest_count || 0,
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ messages: [] });
  }
}
