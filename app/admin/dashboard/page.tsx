import Link from "next/link";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createGuest, deleteGuest, deleteMessage, logoutAdmin, moderateMessage, setGuestActive } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: event } = await supabase
    .from("events")
    .select("id, couple_name, title, timezone")
    .eq("created_by", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!event) {
    return (
      <main className="admin-empty-state">
        <h1>Event belum tersedia</h1>
        <p>Belum ada event yang terhubung dengan akun Anda.</p>
      </main>
    );
  }

  const [guestsResult, rsvpsResult, messagesResult] = await Promise.all([
    supabase.from("guests").select("id, display_name, slug, phone, group_name, is_active, created_at").eq("event_id", event.id).order("created_at", { ascending: false }),
    supabase.from("rsvps").select("status, guest_count").eq("event_id", event.id),
    supabase.from("guest_messages").select("id, sender_name, message, moderation_status, created_at").eq("event_id", event.id).order("created_at", { ascending: false }),
  ]);

  const guests = guestsResult.data ?? [];
  const rsvps = rsvpsResult.data ?? [];
  const messages = messagesResult.data ?? [];
  const attending = rsvps.filter((item) => item.status === "attending");
  const notAttending = rsvps.filter((item) => item.status === "not_attending").length;
  const pax = attending.reduce((sum, item) => sum + (item.guest_count || 0), 0);
  const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <div>
          <div className="admin-brand"><span>R<span>&amp;</span>N</span><small>ADMIN</small></div>
          <nav aria-label="Navigasi admin">
            <Link className="active" href="/admin/dashboard">Ringkasan</Link>
            <a href="#guests">Daftar Tamu</a>
            <a href="#messages">Ucapan</a>
          </nav>
        </div>
        <form action={logoutAdmin}><button type="submit" className="admin-logout">Keluar</button></form>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div><p>RINGKASAN</p><h1>{event.title}</h1></div>
          <div className="admin-avatar" title={user.email}>{user.email?.charAt(0).toUpperCase()}</div>
        </header>

        <section className="admin-stats" aria-label="Statistik undangan">
          <article><span>Total Tamu Diundang</span><strong>{guests.length}</strong><small>{guests.filter((guest) => guest.is_active).length} tamu aktif</small></article>
          <article><span>Konfirmasi Hadir</span><strong>{attending.length}</strong><small>{pax} pax / tamu akumulasi</small></article>
          <article><span>Tidak Hadir</span><strong>{notAttending}</strong><small>Konfirmasi diterima</small></article>
          <article><span>Ucapan Masuk</span><strong>{messages.length}</strong><small>{messages.filter((item) => item.moderation_status === "pending").length} menunggu moderasi</small></article>
        </section>

        <section className="admin-panel" id="guests">
          <div className="admin-panel-head"><div><p>MANajemen TAMU</p><h2>Daftar Tamu Undangan</h2></div></div>

          <form action={createGuest} className="guest-create-form">
            <label>Nama Tamu<input name="displayName" placeholder="Contoh: Bapak Ahmad" required maxLength={100} /></label>
            <label>Kategori / Grup<input name="groupName" placeholder="Teman Kantor" maxLength={60} /></label>
            <label>Nomor WhatsApp <small>opsional</small><input name="phone" type="tel" placeholder="62812..." /></label>
            <button type="submit">+ Tambah Tamu</button>
          </form>

          {guests.length === 0 ? (
            <div className="admin-empty-inline"><strong>Belum ada tamu</strong><span>Tambahkan tamu pertama melalui formulir di atas.</span></div>
          ) : (
            <div className="guest-table-wrap">
              <table className="guest-table">
                <thead><tr><th>Tamu</th><th>Grup</th><th>Status</th><th>Aksi Undangan</th></tr></thead>
                <tbody>{guests.map((guest) => {
                  const link = `${origin}/?to=${encodeURIComponent(guest.display_name)}`;
                  const waText = `Yth. ${guest.display_name},\n\nDengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam pernikahan ${event.couple_name}.\n\nSilakan buka undangan pribadi Anda melalui tautan berikut:\n${link}\n\nMerupakan kehormatan dan kebahagiaan bagi kami atas doa dan kehadiran Anda.`;
                  const phone = guest.phone?.replace(/[^0-9]/g, "");
                  return (
                    <tr key={guest.id}>
                      <td><strong>{guest.display_name}</strong><small>{guest.phone || "Tanpa WhatsApp"}</small></td>
                      <td>{guest.group_name || "—"}</td>
                      <td><span className={guest.is_active ? "status-active" : "status-inactive"}>{guest.is_active ? "Aktif" : "Nonaktif"}</span></td>
                      <td>
                        <div className="guest-actions">
                          <button type="button" className="copy-button" data-copy={link}>Salin Link</button>
                          <button type="button" className="copy-button" data-copy={waText}>Salin Teks WA</button>
                          {phone ? <a className="wa-button" href={`https://wa.me/${phone}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer">Kirim via WA</a> : <span className="wa-disabled">WA belum tersedia</span>}
                          <form action={setGuestActive.bind(null, guest.id, !guest.is_active)}><button type="submit" className="text-action">{guest.is_active ? "Nonaktifkan" : "Aktifkan"}</button></form>
                          <form action={deleteGuest.bind(null, guest.id)}><button type="submit" className="text-action danger" onClick={(event) => { if (!confirm("Hapus tamu ini?")) event.preventDefault(); }}>Hapus</button></form>
                        </div>
                      </td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-panel" id="messages">
          <div className="admin-panel-head"><div><p>BUKU TAMU</p><h2>Moderasi Ucapan &amp; Doa</h2></div></div>
          {messages.length === 0 ? (
            <div className="admin-empty-inline"><strong>Belum ada ucapan</strong><span>Ucapan yang dikirim tamu akan muncul di sini.</span></div>
          ) : (
            <div className="message-list">
              {messages.map((message) => (
                <article className="message-card" key={message.id}>
                  <div className="message-meta"><div><strong>{message.sender_name}</strong><time>{new Date(message.created_at).toLocaleDateString("id-ID", { day:"numeric", month:"long", year:"numeric" })}</time></div><span className={`message-status ${message.moderation_status}`}>{message.moderation_status === "approved" ? "Tampilkan" : message.moderation_status === "rejected" ? "Tersembunyi" : "Menunggu"}</span></div>
                  <p>{message.message}</p>
                  <div className="message-actions">
                    <form action={moderateMessage.bind(null, message.id, "approved")}><button type="submit">Tampilkan</button></form>
                    <form action={moderateMessage.bind(null, message.id, "rejected")}><button type="submit" className="hide-action">Sembunyikan</button></form>
                    <form action={deleteMessage.bind(null, message.id)}><button type="submit" className="delete-action" onClick={(event) => { if (!confirm("Hapus ucapan ini secara permanen?")) event.preventDefault(); }}>Hapus</button></form>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <script dangerouslySetInnerHTML={{ __html: `document.addEventListener('click',async(e)=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Tersalin!';setTimeout(()=>{b.textContent=b.dataset.copy.startsWith('Yth.')?'Salin Teks WA':'Salin Link'},1600)}catch{const t=document.createElement('textarea');t.value=b.dataset.copy;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();b.textContent='Tersalin!'}})` }} />
    </main>
  );
}
