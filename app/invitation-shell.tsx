"use client";

import Image from "next/image";
import { Calendar, Gift, Heart, Home, Image as ImageIcon, MessageSquare, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const eventDate = "Sabtu, 12 Desember 2026";
const mapsUrl = "https://maps.google.com/?q=Plataran+Dharmawangsa+Jakarta";
const navItems = [
  ["sampul", "Sampul", Home],
  ["pasangan", "Pasangan", Heart],
  ["acara", "Acara", Calendar],
  ["galeri", "Galeri", ImageIcon],
  ["kado", "Kado", Gift],
  ["rsvp", "RSVP", MessageSquare],
] as const;

type InvitationShellProps = { guestName: string };

type EventItem = {
  title: string;
  badge: string;
  venue: string;
  address: string;
  sessions: string[];
  start: string;
  end: string;
  note?: string;
};

const events: EventItem[] = [
  {
    title: "Akad Nikah",
    badge: "Khidmat & Sakral",
    venue: "The Glass House · Plataran Dharmawangsa",
    address: "Jl. Dharmawangsa Raya No. 6, Kebayoran Baru, Jakarta Selatan",
    sessions: ["08.00 – 10.00 WIB"],
    start: "20261212T010000Z",
    end: "20261212T030000Z",
  },
  {
    title: "Resepsi Pernikahan",
    badge: "Perayaan Kebahagiaan",
    venue: "Grand Ballroom · Plataran Dharmawangsa",
    address: "Jl. Dharmawangsa Raya No. 6, Kebayoran Baru, Jakarta Selatan",
    sessions: ["Sesi 1 · 11.30 – 13.30 WIB", "Sesi 2 · 18.30 – 21.00 WIB"],
    start: "20261212T043000Z",
    end: "20261212T140000Z",
    note: "Dress code: Earthy Tones / Formal Modern Batik",
  },
];

const story = [
  ["Oktober 2021", "Pertama Bertemu", "Berawal dari pertemuan singkat di sebuah coffee shop teduh di Senopati, bertukar canda dan cerita yang kemudian membuka lembar demi lembar kebersamaan."],
  ["Mei 2024", "Lamaran Penuh Haru", "Di hadapan kedua keluarga besar di sejuknya Bandung, kami mengikat janji saling setia dan melangkah mantap mempersiapkan masa depan bersama."],
  ["Desember 2026", "Menuju Babak Baru", "Ikrar suci pernikahan di hadapan Sang Khalik, keluarga, serta para sahabat terkasih untuk mengarungi bahtera kehidupan sehidup semati."],
];

function Bismillah() {
  return (
    <svg className="bismillah" viewBox="0 0 360 70" role="img" aria-label="Bismillahirrahmanirrahim">
      <text x="180" y="46" textAnchor="middle">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</text>
    </svg>
  );
}

function Countdown() {
  const [remaining, setRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [status, setStatus] = useState<"upcoming" | "in-progress" | "ended">("upcoming");

  useEffect(() => {
    const start = new Date("2026-12-12T08:00:00+07:00").getTime();
    const end = new Date("2026-12-12T21:00:00+07:00").getTime();
    const update = () => {
      const now = Date.now();
      setStatus(now >= end ? "ended" : now >= start ? "in-progress" : "upcoming");
      const distance = Math.max(0, start - now);
      setRemaining({
        days: Math.floor(distance / 86400000),
        hours: Math.floor((distance % 86400000) / 3600000),
        minutes: Math.floor((distance % 3600000) / 60000),
        seconds: Math.floor((distance % 60000) / 1000),
      });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const values = [["Hari", remaining.days], ["Jam", remaining.hours], ["Menit", remaining.minutes], ["Detik", remaining.seconds]];
  return (
    <div className="countdown" aria-live="polite">
      <p className="section-label">Menghitung hari bahagia</p>
      {status === "in-progress" && <p className="countdown-status">Acara sedang berlangsung</p>}
      {status === "ended" && <p className="countdown-status">Acara telah selesai</p>}
      <div className="countdown-grid">
        {values.map(([label, value]) => <div className="countdown-unit" key={label}><strong>{String(value).padStart(2, "0")}</strong><span>{label}</span></div>)}
      </div>
      <p className="countdown-date">{eventDate} · Plataran Dharmawangsa</p>
    </div>
  );
}

function calendarUrl(event: EventItem) {
  const details = `Pernikahan Raka & Nadya · ${event.title}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(details)}&dates=${event.start}/${event.end}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(`${event.venue}, ${event.address}`)}&ctz=Asia%2FJakarta`;
}

function EventCard({ event }: { event: EventItem }) {
  return <article className="event-card">
    <div className="event-card-inner">
      <span className="event-badge">✦ {event.badge}</span>
      <h3>{event.title}</h3>
      <div className="event-time"><span aria-hidden="true">◷</span><div><strong>{eventDate}</strong>{event.sessions.map((session) => <span key={session}>{session}</span>)}</div></div>
      <p className="venue"><strong>{event.venue}</strong>{event.address}</p>
      {event.note && <p className="dress-code">♢ &nbsp;{event.note}</p>}
      <div className="event-actions"><a href={mapsUrl} target="_blank" rel="noreferrer">⌖ Google Maps</a><a href={calendarUrl(event)} target="_blank" rel="noreferrer" className="secondary-action">▣ Simpan Kalender (.ics)</a></div>
    </div>
  </article>;
}

function ProfileCard({ kind, name, parents, handle, initials }: { kind: string; name: string; parents: string; handle: string; initials: string }) {
  return <article className="profile-card"><div className="profile-photo"><span>{initials}</span><i aria-hidden="true">✦</i></div><p className="profile-role">{kind}</p><h3>{name}</h3><p className="parents">{parents}</p><a className="instagram-pill" href={`https://instagram.com/${handle.slice(1)}`} target="_blank" rel="noreferrer">◎ {handle}</a></article>;
}

const galleryPhotos = [
  { src: "/gallery/glasshouse.svg", caption: "Glasshouse Sanctuary", alt: "Raka dan Nadya di ruang kaca bernuansa hijau" },
  { src: "/gallery/forest.svg", caption: "Pine Forest Mist", alt: "Raka dan Nadya berdiri di hutan pinus" },
  { src: "/gallery/rings.svg", caption: "The Sacred Vow Rings", alt: "Detail cincin pernikahan Raka dan Nadya" },
  { src: "/gallery/golden-walk.svg", caption: "Golden Walk", alt: "Raka dan Nadya berjalan di jalur taman saat senja" },
];

function Gallery() {
  const [selected, setSelected] = useState<(typeof galleryPhotos)[number] | null>(null);
  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  return <>
    <div className="media-meta"><span>12 Foto</span><i /> <span>1 Teaser Film</span></div>
    <div className="gallery-grid" aria-label="Galeri foto prewedding">
      {galleryPhotos.map((photo, index) => <button className={`gallery-item gallery-item-${index + 1}`} type="button" key={photo.src} onClick={() => setSelected(photo)} aria-label={`Buka foto ${photo.caption}`}>
        {/* Local editorial SVGs keep the gallery robust without third-party image dependencies. */}
        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 680px) 50vw, 340px" loading="lazy" />
        <span className="gallery-caption">{photo.caption}</span><b aria-hidden="true">⛶</b>
      </button>)}
    </div>
    <article className="video-card">
      <div className="video-poster"><div className="video-badge">◉ Teaser Cinema</div><button type="button" aria-label="Pratinjau Teaser Film Raka dan Nadya" onClick={() => setSelected({ src: "/gallery/cinema.svg", caption: "Raka & Nadya — Kisah Dua Hati", alt: "Pratinjau teaser film Raka dan Nadya" })}>▶</button><span className="video-duration">02:45</span></div>
      <div className="video-copy"><strong>Raka &amp; Nadya — Kisah Dua Hati</strong><span>Plataran Heritage &amp; Hutan Pinus Cikole • Antelope Studio</span></div>
    </article>
    {selected && <div className="lightbox" role="dialog" aria-modal="true" aria-label={selected.caption} onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}>
      <button className="lightbox-close" type="button" aria-label="Tutup pratinjau" onClick={() => setSelected(null)}>×</button>
      <Image src={selected.src} alt={selected.alt} width={1200} height={900} sizes="(max-width: 680px) 92vw, 760px" loading="lazy" />
      <p>{selected.caption}</p>
    </div>}
  </>;
}

async function copyText(text: string, label: string, notify: (message: string) => void) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      if (!document.execCommand("copy")) throw new Error("Copy unavailable");
      document.body.removeChild(textarea);
    }
    notify(`${label} berhasil disalin`);
  } catch {
    notify("Gagal menyalin teks");
  }
}

function RSVPGuestbook({ guestName }: { guestName: string }) {
  const [name, setName] = useState(guestName === "Guest" ? "" : guestName);
  const [status, setStatus] = useState<"attending" | "not_attending" | "maybe">("attending");
  const [guestCount, setGuestCount] = useState(1);
  const [session, setSession] = useState("Sesi 1");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Array<{ id: string; senderName: string; message: string; createdAt: string; attendanceStatus: string; guestCount: number }>>([]);
  const toastTimer = useRef<number | null>(null);

  const notify = (text: string) => {
    setToast(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 3200);
  };

  const mergeFetchedMessages = (
    fetched: Array<{ id: string; senderName: string; message: string; createdAt: string; attendanceStatus: string; guestCount: number }>,
  ) => {
    setMessages((current) => {
      const fetchedIds = new Set(fetched.map((item) => item.id));
      const recentOptimistic = current.filter((item) =>
        !fetchedIds.has(item.id)
        && item.id.startsWith("optimistic-")
        && Date.now() - new Date(item.createdAt).getTime() < 60_000,
      );
      const merged = [...fetched];
      for (const item of recentOptimistic) {
        if (!merged.some((fetchedItem) => fetchedItem.senderName === item.senderName && fetchedItem.message === item.message)) {
          merged.unshift(item);
        }
      }
      return merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    });
  };

  useEffect(() => {
    let active = true;
    const loadMessages = async () => {
      try {
        const response = await fetch("/api/messages", { cache: "no-store", headers: { "Cache-Control": "no-cache" } });
        const data = await response.json();
        if (!response.ok) {
          console.error("messages_refresh_failed", { status: response.status, error: data.error, details: data.details });
          return;
        }
        if (active && Array.isArray(data.messages)) mergeFetchedMessages(data.messages);
      } catch (error) {
        console.error("messages_refresh_exception", error);
      }
    };
    loadMessages();
    const timer = window.setInterval(loadMessages, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const relativeTime = (value: string) => {
    const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
    if (!Number.isFinite(seconds)) return "Baru saja";
    if (seconds < 60) return "Baru saja";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} menit lalu`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} jam lalu`;
    return `${Math.floor(seconds / 86400)} hari lalu`;
  };

  const initials = (value: string) => value.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "TM";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const cleanName = name.replace(/[^\p{L}\p{N} .'’-]/gu, "").trim().slice(0, 80);
    const cleanMessage = message.replace(/<[^>]*>/g, "").trim().slice(0, 500);
    if (cleanName.length < 2) return setError("Nama tamu minimal 2 karakter.");
    if (cleanMessage.length < 3) return setError("Ucapan & doa minimal 3 karakter.");

    setSubmitting(true);
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, status, guestCount: status === "not_attending" ? 0 : guestCount, session, message: cleanMessage, slug: "raka-nadya" }),
      });
      const data = await response.json();
      if (!response.ok) {
        console.error("rsvp_submit_failed", {
          status: response.status,
          error: data.error,
          supabaseCode: data.details?.code,
          supabaseMessage: data.details?.message,
          payload: { name: cleanName, status, guestCount: status === "not_attending" ? 0 : guestCount, session, messageLength: cleanMessage.length, slug: "raka-nadya" },
        });
        const detail = data.details?.code ? ` (${data.details.code})` : "";
        throw new Error(`${data.error || "Gagal mengirim RSVP."}${detail}`);
      }

      const attendanceStatus = status;
      setMessages((current) => {
        const savedMessage = {
          id: data.messageId || `optimistic-${crypto.randomUUID()}`,
          senderName: cleanName,
          message: cleanMessage,
          createdAt: data.createdAt || new Date().toISOString(),
          attendanceStatus,
          guestCount: status === "not_attending" ? 0 : guestCount,
        };
        if (current.some((item) => item.id === savedMessage.id)) return current;
        return [savedMessage, ...current];
      });
      setMessage("");
      notify("RSVP dan ucapan berhasil terkirim!");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Gagal mengirim RSVP.");
    } finally {
      setSubmitting(false);
    }
  }

  return <>
    <div className="rsvp-heading"><span className="section-kicker">Konfirmasi &amp; Harapan</span><h2>RSVP &amp; Doa Restu</h2><p>Merupakan kehormatan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.</p><div className="heading-ornament"><span /></div></div>
    <form className="rsvp-card" onSubmit={submit} noValidate>
      <div className="field"><label htmlFor="rsvp-name">Nama Tamu <small>*wajib</small></label><input id="rsvp-name" value={name} maxLength={80} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Dimas Anggara" required /></div>
      <fieldset className="field"><legend>Status Kehadiran</legend><div className="attendance-options">
        <button type="button" className={status === "attending" ? "selected" : ""} aria-pressed={status === "attending"} onClick={() => setStatus("attending")}>✓ &nbsp; Hadir</button>
        <button type="button" className={status === "not_attending" ? "selected" : ""} aria-pressed={status === "not_attending"} onClick={() => setStatus("not_attending")}>× &nbsp; Tidak Hadir</button>
        <button type="button" className={status === "maybe" ? "selected" : ""} aria-pressed={status === "maybe"} onClick={() => setStatus("maybe")}>? &nbsp; Belum Pasti</button>
      </div></fieldset>
      {status !== "not_attending" && <div className="field"><label htmlFor="guest-count">Jumlah Tamu</label><select id="guest-count" value={guestCount} onChange={(event) => setGuestCount(Number(event.target.value))}>{[1,2,3,4].map((count) => <option value={count} key={count}>{count} orang</option>)}</select></div>}
      {status === "attending" && <div className="field"><label htmlFor="reception-session">Sesi Resepsi</label><select id="reception-session" value={session} onChange={(event) => setSession(event.target.value)}><option>Sesi 1</option><option>Sesi 2</option></select></div>}
      <div className="field"><label htmlFor="rsvp-message">Ucapan &amp; Doa <small>*wajib</small></label><textarea id="rsvp-message" value={message} maxLength={500} onChange={(event) => setMessage(event.target.value)} rows={4} placeholder="Tuliskan harapan dan doa terbaik Anda..." required /><small className="character-count">{message.length}/500</small></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="rsvp-submit" type="submit" disabled={submitting}>{submitting ? "Mengirim..." : "Kirim Konfirmasi & Doa"}<span>→</span></button>
    </form>

    <div className="wishes-heading"><div><span /> <h3>Buku Tamu Terbuka</h3></div><b>{messages.length} Doa Tampil</b></div>
    <div className="wishes-list" aria-live="polite">
      {messages.length === 0 ? <div className="empty-wishes"><strong>Belum ada ucapan publik</strong><span>Ucapan pertama akan tampil setelah moderasi disetujui.</span></div> : messages.map((item) => <article className="wish-card" key={item.id}><div className="wish-meta"><div className="wish-author"><i>{initials(item.senderName)}</i><div><strong>{item.senderName}</strong><small>{relativeTime(item.createdAt)}</small></div></div><span className={item.attendanceStatus === "attending" ? "status-present" : item.attendanceStatus === "not_attending" ? "status-absent" : "status-maybe"}>{item.attendanceStatus === "attending" ? `✓ Hadir${item.guestCount ? ` (${item.guestCount})` : ""}` : item.attendanceStatus === "not_attending" ? "× Tidak Hadir" : "? Belum Pasti"}</span></div><p>{item.message}</p></article>)}
    </div>

    <article className="closing-card"><div className="closing-monogram">R &amp; N</div><h3>Terima Kasih</h3><p>Merupakan suatu kehormatan dan kebahagiaan bagi kami atas segala cinta, doa restu tulus, dan kesediaan Anda menjadi bagian saksi cinta kami.</p><small>Salam Hangat, Raka &amp; Nadya</small></article>
    {toast && <div className="copy-toast" role="status" aria-live="polite">✓ &nbsp; {toast}</div>}
  </>;
}

function DigitalGift() {
  const [toast, setToast] = useState("");
  const [open, setOpen] = useState({ qris: false, address: false });
  const toastTimer = useRef<number | null>(null);
  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  };

  return <>
    <div className="gift-cards">
      <article className="bank-card"><div className="bank-head"><span className="bank-bca">BCA</span><small>Transfer Bank</small><b>◉</b></div><div className="account"><small>Nomor Rekening</small><strong>8270914321</strong><span>BCA Cab. Sudirman</span><p>a.n Raka Pratama Daniswara</p></div><button type="button" onClick={() => copyText("8270914321", "Rekening BCA Raka", notify)}>▣ &nbsp; Salin No. Rekening</button></article>
      <article className="bank-card"><div className="bank-head"><span className="bank-mandiri">Mandiri</span><small>Transfer Bank</small><b>◉</b></div><div className="account"><small>Nomor Rekening</small><strong>1310098765432</strong><span>Mandiri Senayan</span><p>a.n Nadya Kirana Larasati</p></div><button type="button" onClick={() => copyText("1310098765432", "Rekening Mandiri Nadya", notify)}>▣ &nbsp; Salin No. Rekening</button></article>
    </div>
    <div className="gift-accordions">
      <article className="accordion-card"><button className="accordion-trigger" type="button" aria-expanded={open.qris} aria-controls="qris-panel" onClick={() => setOpen((state) => ({ ...state, qris: !state.qris }))}><span className="accordion-icon">⌗</span><span><strong>Amplop Digital via QRIS</strong><small>BCA Mobile, GoPay, OVO, ShopeePay, Dana</small></span><b className={open.qris ? "rotated" : ""}>⌄</b></button>{open.qris && <div className="accordion-panel" id="qris-panel"><div className="qris-box"><span className="qris-brand">QRIS</span><div className="qris-code" role="img" aria-label="Kode pembayaran QRIS Raka dan Nadya"><svg viewBox="0 0 100 100"><rect x="5" y="5" width="28" height="28" rx="3"/><rect x="11" y="11" width="16" height="16"/><rect x="67" y="5" width="28" height="28" rx="3"/><rect x="73" y="11" width="16" height="16"/><rect x="5" y="67" width="28" height="28" rx="3"/><rect x="11" y="73" width="16" height="16"/><g><rect x="40" y="10" width="8" height="8"/><rect x="54" y="18" width="6" height="6"/><rect x="38" y="28" width="12" height="12"/><rect x="56" y="32" width="7" height="7"/><rect x="22" y="42" width="10" height="10"/><rect x="38" y="42" width="8" height="8"/><rect x="52" y="44" width="10" height="10"/><rect x="68" y="48" width="12" height="12"/><rect x="82" y="38" width="8" height="8"/><rect x="40" y="58" width="8" height="8"/><rect x="54" y="56" width="12" height="12"/><rect x="64" y="72" width="8" height="8"/><rect x="78" y="82" width="10" height="10"/><rect x="84" y="66" width="6" height="6"/><rect x="38" y="78" width="10" height="10"/><rect x="52" y="82" width="8" height="8"/></g></svg></div><small>Scan menggunakan mobile banking atau e-wallet</small></div></div>}</article>
      <article className="accordion-card"><button className="accordion-trigger" type="button" aria-expanded={open.address} aria-controls="address-panel" onClick={() => setOpen((state) => ({ ...state, address: !state.address }))}><span className="accordion-icon">⌖</span><span><strong>Kirim Kado Fisik</strong><small>Alamat kediaman mempelai pengantin</small></span><b className={open.address ? "rotated" : ""}>⌄</b></button>{open.address && <div className="accordion-panel" id="address-panel"><div className="address-box"><small>Alamat Penerima</small><p>Jl. Kemang Timur Raya No. 42B, RT 004 / RW 03, Bangka, Mampang Prapatan, Jakarta Selatan, DKI Jakarta 12730</p><span>Penerima: Nadya Kirana / Raka Pratama (0812-8899-2345)</span><button type="button" onClick={() => copyText("Jl. Kemang Timur Raya No. 42B, RT 004 / RW 03, Bangka, Mampang Prapatan, Jakarta Selatan, DKI Jakarta 12730", "Alamat pengiriman kado", notify)}>▣ &nbsp; Salin Alamat Lengkap</button></div></div>}</article>
    </div>
    {toast && <div className="copy-toast" role="status" aria-live="polite">✓ &nbsp; {toast}</div>}
  </>;
}

export default function InvitationShell({ guestName }: InvitationShellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [isVolumeOpen, setIsVolumeOpen] = useState(false);
  const [active, setActive] = useState("sampul");
  const audioRef = useRef<HTMLAudioElement>(null);
  const navRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const isManualScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<number | null>(null);
  const scrollSpySyncRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!isOpen) return;

    const sectionIds = navItems.map(([id]) => id);

    // Deterministic scroll spy: one probe at the viewport center selects the last
    // section whose top has passed it, so the highlight never oscillates at borders.
    const updateActiveFromScroll = () => {
      if (isManualScrollingRef.current) return;

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        setActive("rsvp");
        return;
      }

      const probe = window.scrollY + window.innerHeight * 0.5;
      let currentId = sectionIds[0];
      for (const id of sectionIds) {
        const section = document.getElementById(id);
        if (!section) continue;
        if (section.getBoundingClientRect().top + window.scrollY <= probe) currentId = id;
        else break;
      }
      setActive(currentId);
    };

    scrollSpySyncRef.current = updateActiveFromScroll;

    let frame = 0;
    const onScroll = () => {
      if (isManualScrollingRef.current || frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateActiveFromScroll();
      });
    };

    // Release the click lock as soon as the programmatic scroll settles; browsers
    // without scrollend support fall back to the timeout set in the click handler.
    const onScrollEnd = () => {
      if (!isManualScrollingRef.current) return;
      isManualScrollingRef.current = false;
      if (scrollTimeoutRef.current !== null) {
        window.clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = null;
      }
      updateActiveFromScroll();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateActiveFromScroll);
    window.addEventListener("scrollend", onScrollEnd);
    updateActiveFromScroll();

    return () => {
      isManualScrollingRef.current = false;
      scrollSpySyncRef.current = null;
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateActiveFromScroll);
      window.removeEventListener("scrollend", onScrollEnd);
    };
  }, [isOpen]);

  useEffect(() => {
    navRefs.current[active]?.scrollIntoView({ inline: "center", behavior: "smooth", block: "nearest" });
  }, [active, isOpen]);

  useEffect(() => () => {
    if (scrollTimeoutRef.current !== null) window.clearTimeout(scrollTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    try { if (audio.paused) { await audio.play(); setIsPlaying(true); } else { audio.pause(); setIsPlaying(false); } } catch { setIsPlaying(false); }
  }
  async function openInvitation() {
    setIsOpen(true);
    const audio = audioRef.current;
    if (audio) audio.volume = volume;
    try { await audio?.play(); setIsPlaying(true); } catch { setIsPlaying(false); }
  }

  return <main className="invitation-page">
    <audio ref={audioRef} loop preload="none" src="/audio/wedding-music-1.mp3" aria-label="Musik latar undangan" />
    {!isOpen && <section id="sampul" className="cover" aria-labelledby="cover-title"><div className="cover-content"><p className="eyebrow"><span /> The wedding of <span /></p><div className="monogram" aria-label="Monogram R dan N"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="55" /><circle cx="60" cy="60" r="49" className="monogram-inner" /><text x="45" y="69">R</text><text x="60" y="65" className="monogram-amp">&amp;</text><text x="75" y="69">N</text></svg></div><div className="cover-names"><span>Raka</span><i>&amp;</i><span>Nadya</span></div><div className="ornament"><span />✦<span /></div><p className="cover-date">{eventDate}</p><div className="guest-card"><span>Kepada Yth. Bapak/Ibu/Saudara/i</span><strong>{guestName}</strong></div><h1 id="cover-title" className="sr-only">Undangan pernikahan Raka dan Nadya untuk {guestName}</h1><button className="open-button" type="button" onClick={openInvitation}>✉ &nbsp; Buka Undangan <b>→</b></button><p className="cover-hint">Mohon maaf apabila ada kesalahan penulisan nama</p></div><div className="leaf leaf-left" aria-hidden="true">⌁</div><div className="leaf leaf-right" aria-hidden="true">⌁</div></section>}
    {isOpen && <div className="invitation-content pb-24">
      <section id="sampul" className="sampul-section" aria-label="Sampul undangan" />
      <section id="pasangan" className="content-section profile-section">
        <p className="eyebrow">Pernikahan Raka &amp; Nadya</p><Bismillah /><p className="quran-quote">“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu merasa tenteram kepadanya.”</p><p className="citation">QS. Ar-Rum: 21</p><div className="content-divider">✦</div><div className="profiles"><ProfileCard kind="Mempelai pria" name="Raka Pratama Daniswara" parents="Putra pertama dari Bpk. Ir. Daniswara Hendra & Ibu Dr. Ratna Lestari" handle="@rakapratama" initials="R" /><ProfileCard kind="Mempelai wanita" name="Nadya Kirana Larasati" parents="Putri kedua dari Bpk. Prof. Bambang Wijaya & Ibu Endah Sulistiyowati" handle="@nadyakirana" initials="N" /></div></section>
      <section id="acara" className="content-section acara-section"><div className="section-heading"><span className="section-kicker">Rangkaian Hari Bahagia</span><h2>Waktu &amp; Tempat</h2><p>Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu.</p></div><Countdown /><div className="events">{events.map((event) => <EventCard event={event} key={event.title} />)}</div><div className="map-card"><div><span className="section-label">Lokasi acara</span><strong>Plataran Dharmawangsa</strong><span>Jakarta Selatan</span></div><a href={mapsUrl} target="_blank" rel="noreferrer">Buka Maps ↗</a></div></section>
      <section id="story" className="content-section story-section"><div className="section-heading"><span className="section-kicker">Perjalanan Dua Hati</span><h2>Kisah Kami</h2><p>Setiap babak dirajut dengan cinta, tawa, dan doa yang menuntun kami menuju satu tujuan.</p></div><div className="timeline">{story.map(([date, title, description], index) => <article className={`story-item ${index === 2 ? "story-highlight" : ""}`} key={date}><div className="timeline-dot">{index === 2 ? "♥" : ""}</div><div className="story-card"><span>{date}</span><h3>{title}</h3><p>{description}</p></div></article>)}</div></section>
      <section id="galeri" className="content-section gallery-section"><span className="section-kicker">Dokumentasi Momen</span><h2>Galeri Potret Bahagia</h2><p>Setiap jengkal tawa dan tatapan hangat di antara kami, diabadikan dalam balutan keheningan alam.</p><Gallery /></section>
      <section id="kado" className="content-section gift-section"><span className="section-kicker">Tanda Kasih</span><h2>Kado &amp; Amplop Digital</h2><p>Doa restu Anda merupakan karunia terindah bagi kami. Namun jika memberi adalah ungkapan kasih Anda, berikut kemudahannya.</p><DigitalGift /></section>
      <section id="rsvp" className="content-section rsvp-section"><RSVPGuestbook guestName={guestName} /></section>
      <footer className="closing">Terima kasih atas doa dan kehadiran Anda.<br /><strong>Raka &amp; Nadya</strong></footer>
    </div>}
    {isOpen && <>
      <div className="fixed top-4 right-4 z-20 flex items-center gap-2">
        <div className="relative hidden sm:flex">
          <button
            className="grid h-11 w-11 place-items-center rounded-full border border-[#B89758]/40 bg-white/90 text-[#2D3E34] shadow-[0_8px_24px_#2d3e3420] backdrop-blur-md transition-colors hover:bg-white"
            type="button"
            onClick={() => setIsVolumeOpen((open) => !open)}
            aria-label="Atur volume musik latar"
            aria-expanded={isVolumeOpen}
            aria-controls="volume-popover"
          >
            {volume === 0 ? <VolumeX size={18} strokeWidth={1.8} aria-hidden="true" /> : <Volume2 size={18} strokeWidth={1.8} aria-hidden="true" />}
          </button>
          {isVolumeOpen && (
            <div id="volume-popover" className="absolute right-0 top-full mt-2 flex items-center gap-2 rounded-full border border-[#2D3E34]/15 bg-[#FAF8F5]/95 px-3 py-1.5 shadow-lg backdrop-blur-md">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(event) => {
                  const nextVolume = Number(event.target.value);
                  setVolume(nextVolume);
                  if (audioRef.current) audioRef.current.volume = nextVolume;
                }}
                aria-label="Volume musik latar"
                className="h-1.5 w-24 cursor-pointer accent-[#2D3E34]"
              />
              <span className="min-w-8 text-center text-xs font-semibold text-[#2D3E34]">{Math.round(volume * 100)}%</span>
            </div>
          )}
        </div>
        <button
          className="grid h-11 w-11 place-items-center rounded-full border border-[#B89758]/40 bg-white/90 text-[#2D3E34] shadow-[0_8px_24px_#2d3e3420] backdrop-blur-md transition-colors hover:bg-white"
          type="button"
          onClick={toggleMusic}
          aria-label={isPlaying ? "Matikan backsound" : "Putar backsound"}
          aria-pressed={isPlaying}
        >
          {isPlaying ? "♫" : "♪"}
        </button>
      </div>
      <nav className="bottom-dock" aria-label="Navigasi undangan">
        {navItems.map(([id, label, Icon]) => <a
          ref={(link) => { navRefs.current[id] = link; }}
          href={`#${id}`}
          key={id}
          className={active === id ? "active" : ""}
          onClick={(event) => {
            event.preventDefault();
            if (id === "sampul") {
              isManualScrollingRef.current = false;
              if (scrollTimeoutRef.current !== null) {
                window.clearTimeout(scrollTimeoutRef.current);
                scrollTimeoutRef.current = null;
              }
              setIsOpen(false);
              setActive("sampul");
              window.history.replaceState(null, "", "#sampul");
              window.scrollTo({ top: 0, behavior: "smooth" });
              return;
            }

            // Lock the scroll spy so the highlight jumps straight to the target
            // instead of flickering through every section crossed on the way.
            setActive(id);
            isManualScrollingRef.current = true;
            if (scrollTimeoutRef.current !== null) window.clearTimeout(scrollTimeoutRef.current);
            document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
            window.history.replaceState(null, "", `#${id}`);

            // Fallback for browsers without scrollend: only unlock once the scroll
            // position has actually settled (long smooth scrolls can exceed 800ms).
            let lastY = window.scrollY;
            let stableChecks = 0;
            const unlockWhenSettled = () => {
              const y = window.scrollY;
              if (y !== lastY) {
                lastY = y;
                stableChecks = 0;
              } else {
                stableChecks += 1;
                if (stableChecks >= 2) {
                  isManualScrollingRef.current = false;
                  scrollTimeoutRef.current = null;
                  scrollSpySyncRef.current?.();
                  return;
                }
              }
              scrollTimeoutRef.current = window.setTimeout(unlockWhenSettled, 120);
            };
            scrollTimeoutRef.current = window.setTimeout(unlockWhenSettled, 800);
          }}
        >
          <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
          <span className="dock-label">{label}</span>
        </a>)}
      </nav>
    </>}
  </main>;
}
