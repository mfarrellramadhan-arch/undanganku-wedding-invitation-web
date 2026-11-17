"use client";

import { useRef, useState } from "react";

const eventDate = "Minggu, 14 Juni 2026";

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
      <audio ref={audioRef} loop preload="none" src="/audio/wedding-ambience.wav" />

      {!isOpen && (
        <section className="cover" aria-labelledby="cover-title">
          <div className="cover-glow cover-glow-one" aria-hidden="true" />
          <div className="cover-glow cover-glow-two" aria-hidden="true" />
          <div className="cover-content">
            <p className="eyebrow">The wedding of</p>
            <div className="cover-names" aria-label="Raka dan Kirana">
              <span>Raka</span>
              <i>&amp;</i>
              <span>Kirana</span>
            </div>
            <div className="ornament" aria-hidden="true">
              <span />✦<span />
            </div>
            <p className="cover-date">{eventDate}</p>
            <div className="guest-card">
              <span>Dear</span>
              <strong>{guestName}</strong>
            </div>
            <h1 id="cover-title" className="sr-only">
              Undangan pernikahan Raka dan Kirana untuk {guestName}
            </h1>
            <button className="open-button" type="button" onClick={openInvitation}>
              <span aria-hidden="true">♡</span>
              Buka Undangan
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
            <p className="eyebrow">Welcome, {guestName}</p>
            <h1 id="welcome-title">Dengan penuh suka cita</h1>
            <p className="intro">
              Kami mengundang Bapak/Ibu/Saudara untuk menjadi bagian dari hari bahagia kami.
            </p>
            <div className="content-divider" aria-hidden="true">✦</div>
            <p className="invitation-label">Raka &amp; Kirana</p>
            <p className="event-date">{eventDate}</p>
            <p className="event-place">Gedung Serbaguna Nusantara<br />Jakarta Selatan</p>
            <button className="music-button" type="button" onClick={toggleMusic} aria-pressed={isPlaying}>
              <span aria-hidden="true">{isPlaying ? "♫" : "♪"}</span>
              {isPlaying ? "Matikan backsound" : "Putar backsound"}
            </button>
          </div>
        </section>
      )}

      {isOpen && (
        <button className="floating-music" type="button" onClick={toggleMusic} aria-label={isPlaying ? "Matikan backsound" : "Putar backsound"} aria-pressed={isPlaying}>
          {isPlaying ? "♫" : "♪"}
        </button>
      )}
    </main>
  );
}
