import type { Metadata } from "next";

import InvitationShell from "./invitation-shell";

type SearchParams = Record<string, string | string[] | undefined>;


function getGuestName(searchParams: SearchParams) {
  const value = searchParams.to;
  const candidate = Array.isArray(value) ? value[0] : value;

  if (!candidate) {
    return "Guest";
  }

  const name = candidate.trim().replace(/[\u0000-\u001F\u007F]/g, "");
  return name.slice(0, 80) || "Guest";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const guestName = getGuestName(await searchParams);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
  const ogUrl = new URL("/api/og", baseUrl);
  ogUrl.searchParams.set("to", guestName);
  const canonicalUrl = new URL("/", baseUrl);
  canonicalUrl.searchParams.set("to", guestName);

  const title = guestName === "Guest"
    ? "Undangan Pernikahan Raka & Nadya"
    : `Undangan Pernikahan Raka & Nadya — Khusus Untuk ${guestName}`;
  const description = guestName === "Guest"
    ? "Dengan penuh sukacita, Raka & Nadya mengundang Anda hadir dan memberikan doa restu pada 12 Desember 2026."
    : `Dengan penuh sukacita, Raka & Nadya mengundang ${guestName} hadir dan memberikan doa restu pada 12 Desember 2026.`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl.toString() },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: canonicalUrl.toString(),
      siteName: "Pernikahan Raka & Nadya",
      title,
      description,
      images: [{ url: ogUrl.toString(), width: 1200, height: 630, alt: `Undangan Raka & Nadya untuk ${guestName}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogUrl.toString()],
    },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const guestName = getGuestName(await searchParams);

  return <InvitationShell guestName={guestName} />;
}
