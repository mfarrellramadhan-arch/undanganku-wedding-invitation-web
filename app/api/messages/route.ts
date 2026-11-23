import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { createSupabaseAdminClient } from "../../../lib/supabase/admin";
import { getSupabaseAnonKey, getSupabaseUrl } from "../../../lib/supabase/env";

function errorPayload(error: { code?: string; message?: string; details?: string | null; hint?: string | null }) {
  return {
    code: error.code ?? null,
    message: error.message ?? "Unknown Supabase error",
    details: error.details ?? null,
    hint: error.hint ?? null,
  };
}

export async function GET() {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json({
        messages: [],
        error: "Database belum dikonfigurasi.",
        details: { code: "CONFIG_MISSING", message: "NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY kosong." },
      }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }

    const supabase: SupabaseClient = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createSupabaseAdminClient()
      : createClient(getSupabaseUrl(), getSupabaseAnonKey(), {
          auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
        });

    const event = await supabase.from("events").select("id").eq("slug", "raka-nadya").eq("is_published", true).maybeSingle();
    if (event.error) {
      const details = errorPayload(event.error);
      console.error("messages_event_load_failed", details);
      return NextResponse.json({ messages: [], error: "Gagal memuat event.", details }, { status: 500, headers: { "Cache-Control": "no-store" } });
    }
    if (!event.data) return NextResponse.json({ messages: [] }, { headers: { "Cache-Control": "no-store" } });

    const messages = await supabase
      .from("guest_messages")
      .select("id, sender_name, message, created_at, guest_id")
      .eq("event_id", event.data.id)
      .eq("moderation_status", "approved")
      .order("created_at", { ascending: false })
      .limit(50);

    if (messages.error) {
      const details = errorPayload(messages.error);
      console.error("messages_load_failed", details);
      return NextResponse.json({ messages: [], error: "Gagal memuat ucapan.", details }, { status: 500, headers: { "Cache-Control": "no-store" } });
    }

    const guestIds = messages.data.map((item) => item.guest_id).filter((id): id is string => Boolean(id));
    let rsvpByGuest: Record<string, { status: string; guest_count: number }> = {};
    if (guestIds.length) {
      const rsvps = await supabase.from("rsvps").select("guest_id,status,guest_count").in("guest_id", guestIds);
      if (rsvps.error) {
        console.error("messages_rsvp_load_failed", errorPayload(rsvps.error));
      } else {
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
  } catch (error) {
    const details = errorPayload({
      code: "MESSAGES_EXCEPTION",
      message: error instanceof Error ? error.message : String(error),
      details: error instanceof Error ? error.stack ?? null : null,
    });
    console.error("messages_request_failed", details);
    return NextResponse.json({ messages: [], error: "Gagal memuat ucapan.", details }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
