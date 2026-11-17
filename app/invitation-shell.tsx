"use client";

import { useEffect, useRef, useState } from "react";

const eventDate = "Sabtu, 12 Desember 2026";
const mapsUrl = "https://maps.google.com/?q=Plataran+Dharmawangsa+Jakarta";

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

export default function InvitationShell({ guestName }: InvitationShellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [active, setActive] = useState("sampul");
  const audioRef = useRef<HTMLAudioElement>(null);
  const navItems = [["sampul", "Sampul"], ["pasangan", "Pasangan"], ["acara", "Acara"], ["galeri", "Galeri"], ["kado", "Kado"], ["rsvp", "RSVP"]];

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    try { if (audio.paused) { await audio.play(); setIsPlaying(true); } else { audio.pause(); setIsPlaying(false); } } catch { setIsPlaying(false); }
  }
  async function openInvitation() { setIsOpen(true); try { await audioRef.current?.play(); setIsPlaying(true); } catch { setIsPlaying(false); } }

  return <main className="invitation-page">
    <audio ref={audioRef} loop preload="none" src="/audio/wedding-ambience.wav" aria-label="Musik latar undangan" />
    {!isOpen && <section id="sampul" className="cover" aria-labelledby="cover-title"><div className="cover-content"><p className="eyebrow"><span /> The wedding of <span /></p><div className="monogram" aria-label="Monogram R dan N"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="55" /><circle cx="60" cy="60" r="49" className="monogram-inner" /><text x="45" y="69">R</text><text x="60" y="65" className="monogram-amp">&amp;</text><text x="75" y="69">N</text></svg></div><div className="cover-names"><span>Raka</span><i>&amp;</i><span>Nadya</span></div><div className="ornament"><span />✦<span /></div><p className="cover-date">{eventDate}</p><div className="guest-card"><span>Kepada Yth. Bapak/Ibu/Saudara/i</span><strong>{guestName}</strong></div><h1 id="cover-title" className="sr-only">Undangan pernikahan Raka dan Nadya untuk {guestName}</h1><button className="open-button" type="button" onClick={openInvitation}>✉ &nbsp; Buka Undangan <b>→</b></button><p className="cover-hint">Mohon maaf apabila ada kesalahan penulisan nama</p></div><div className="leaf leaf-left" aria-hidden="true">⌁</div><div className="leaf leaf-right" aria-hidden="true">⌁</div></section>}
    {isOpen && <div id="sampul" className="invitation-content">
      <section id="pasangan" className="content-section profile-section"><p className="eyebrow">Pernikahan Raka &amp; Nadya</p><Bismillah /><p className="quran-quote">“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu merasa tenteram kepadanya.”</p><p className="citation">QS. Ar-Rum: 21</p><div className="content-divider">✦</div><div className="profiles"><ProfileCard kind="Mempelai pria" name="Raka Pratama Daniswara" parents="Putra pertama dari Bpk. Ir. Daniswara Hendra & Ibu Dr. Ratna Lestari" handle="@rakapratama" initials="R" /><ProfileCard kind="Mempelai wanita" name="Nadya Kirana Larasati" parents="Putri kedua dari Bpk. Prof. Bambang Wijaya & Ibu Endah Sulistiyowati" handle="@nadyakirana" initials="N" /></div></section>
      <section id="acara" className="content-section acara-section"><div className="section-heading"><span className="section-kicker">Rangkaian Hari Bahagia</span><h2>Waktu &amp; Tempat</h2><p>Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu.</p></div><Countdown /><div className="events">{events.map((event) => <EventCard event={event} key={event.title} />)}</div><div className="map-card"><div><span className="section-label">Lokasi acara</span><strong>Plataran Dharmawangsa</strong><span>Jakarta Selatan</span></div><a href={mapsUrl} target="_blank" rel="noreferrer">Buka Maps ↗</a></div></section>
      <section id="story" className="content-section story-section"><div className="section-heading"><span className="section-kicker">Perjalanan Dua Hati</span><h2>Kisah Kami</h2><p>Setiap babak dirajut dengan cinta, tawa, dan doa yang menuntun kami menuju satu tujuan.</p></div><div className="timeline">{story.map(([date, title, description], index) => <article className={`story-item ${index === 2 ? "story-highlight" : ""}`} key={date}><div className="timeline-dot">{index === 2 ? "♥" : ""}</div><div className="story-card"><span>{date}</span><h3>{title}</h3><p>{description}</p></div></article>)}</div></section>
      <section id="galeri" className="content-section placeholder-section"><span className="section-kicker">Segera hadir</span><h2>Galeri</h2><p>Momen-momen hangat kami akan segera kami bagikan di sini.</p></section>
      <section id="kado" className="content-section placeholder-section"><span className="section-kicker">Tanda kasih</span><h2>Amplop Digital</h2><p>Informasi kado digital akan tersedia setelah undangan dibuka penuh.</p></section>
      <section id="rsvp" className="content-section placeholder-section"><span className="section-kicker">Kehadiran</span><h2>RSVP &amp; Doa</h2><p>Konfirmasi kehadiran dan kirimkan doa terbaik untuk Raka &amp; Nadya.</p></section>
      <footer className="closing">Terima kasih atas doa dan kehadiran Anda.<br /><strong>Raka &amp; Nadya</strong></footer>
    </div>}
    {isOpen && <><button className="floating-music" type="button" onClick={toggleMusic} aria-label={isPlaying ? "Matikan backsound" : "Putar backsound"} aria-pressed={isPlaying}>{isPlaying ? "♫" : "♪"}</button><nav className="bottom-dock" aria-label="Navigasi undangan">{navItems.map(([id, label]) => <a href={`#${id}`} key={id} className={active === id ? "active" : ""} onClick={() => setActive(id)}>{label}</a>)}</nav></>}
  </main>;
}
