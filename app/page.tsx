export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <section className="w-full max-w-2xl rounded-3xl border border-[#eadbd2] bg-white p-8 text-center shadow-sm sm:p-12">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-accent">
          Digital Wedding Invitation
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
          A beautiful beginning starts here.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
          The invitation foundation is ready for the couple profile, event details,
          RSVP, guestbook, and gallery sections.
        </p>
        <div className="mt-8 inline-flex rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-sm">
          Tailwind CSS is configured
        </div>
      </section>
    </main>
  );
}
