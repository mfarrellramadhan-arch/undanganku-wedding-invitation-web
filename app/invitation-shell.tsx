"use client";

import { useRef, useState } from "react";

const eventDate = "Sabtu, 12 Desember 2026";

type InvitationShellProps = {
  guestName: string;
};

export default function InvitationShell({ guestName }: InvitationShellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (audio.paused) {
        await audio.play();
        setIsPlaying(true);
      } else {
        audio.pause();
        setIsPlaying(false);
      }
    } catch {
      // Some browsers still block playback. The invitation remains usable.
      setIsPlaying(false);
    }
  }

  async function openInvitation() {
    setIsOpen(true);
    const audio = audioRef.current;

    if (!audio) return;

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }

  return (
    <main className="invitation-page">
      <audio ref={audioRef} loop preload="none" aria-label="Musik latar undangan" />

      {!isOpen && (
          <section className="cover" aria-labelledby="cover-title">
          <div className="cover-glow cover-glow-one" aria-hidden="true" />
          <div className="cover-glow cover-glow-two" aria-hidden="true" />
          <div className="cover-content">
            <p className="eyebrow"><span className="eyebrow-dot" /> The wedding of <span className="eyebrow-dot" /></p>
            <div className="monogram" aria-label="Monogram R dan N">
              <svg viewBox="0 0 120 120" role="img" aria-hidden="true">
                <circle cx="60" cy="60" r="55" />
                <circle cx="60" cy="60" r="49" className="monogram-inner" />
                <text x="45" y="69">R</text><text x="60" y="65" className="monogram-amp">&amp;</text><text x="75" y="69">N</text>
              </svg>
            </div>
            <div className="cover-names" aria-label="Raka dan Nadya">
              <span>Raka</span>
              <i>&amp;</i>
              <span>Nadya</span>
            </div>
            <div className="ornament" aria-hidden="true">
              <span />✦<span />
            </div>
            <p className="cover-date">{eventDate}</p>
            <div className="guest-card">
              <span>Kepada Yth. Bapak/Ibu/Saudara/i</span>
              <strong>{guestName}</strong>
            </div>
            <h1 id="cover-title" className="sr-only">
               Undangan pernikahan Raka dan Nadya untuk {guestName}
            </h1>
            <button className="open-button" type="button" onClick={openInvitation}>
              <span aria-hidden="true">✉</span>
              Buka Undangan <b aria-hidden="true">→</b>
            </button>
            <p className="cover-hint">Mohon maaf apabila ada kesalahan penulisan nama</p>
          </div>
          <div className="leaf leaf-left" aria-hidden="true">⌁</div>
          <div className="leaf leaf-right" aria-hidden="true">⌁</div>
        </section>
      )}

      {isOpen && (
        <section className="invitation-content" aria-labelledby="welcome-title">
          <div className="content-inner">
            <p className="eyebrow">Pernikahan Raka &amp; Nadya</p>
            <div className="content-monogram"><span>R</span><i>&amp;</i><span>N</span></div>
            <h1 id="welcome-title">Dengan penuh suka cita</h1>
            <p className="intro">
              Kami mengundang Bapak/Ibu/Saudara untuk menjadi bagian dari hari bahagia kami.
            </p>
            <div className="content-divider" aria-hidden="true">✦</div>
            <p className="invitation-label">Raka &amp; Nadya</p>
            <p className="event-date">{eventDate}</p>
            <p className="event-place">The Glass House, Plataran Dharmawangsa<br />Jakarta Selatan</p>
            <div className="details-grid" aria-label="Ringkasan undangan">
              <div><small>AKAD NIKAH</small><strong>08.00 – 10.00 WIB</strong></div>
              <div><small>RESEPSI</small><strong>11.30 – 21.00 WIB</strong></div>
            </div>
            <button className="music-button" type="button" onClick={toggleMusic} aria-pressed={isPlaying}>
              <span aria-hidden="true">{isPlaying ? "♫" : "♪"}</span>
              {isPlaying ? "Matikan backsound" : "Putar backsound"}
            </button>
          </div>
        </section>
      )}

      {isOpen && (
        <>
        <button className="floating-music" type="button" onClick={toggleMusic} aria-label={isPlaying ? "Matikan backsound" : "Putar backsound"} aria-pressed={isPlaying}>
          {isPlaying ? "♫" : "♪"}
        </button>
        <nav className="bottom-dock" aria-label="Navigasi undangan">
          {['Sampul', 'Pasangan', 'Acara', 'Galeri', 'Kado', 'RSVP'].map((item, index) => <a href={`#${item.toLowerCase()}`} key={item} className={index === 0 ? "active" : ""}>{item}</a>)}
        </nav>
        </>
      )}
    </main>
  );
}
