import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-foreground">Invitation not found</h1>
        <p className="mt-3 text-muted">The invitation page you requested does not exist.</p>
        <Link
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          href="/"
        >
          Return home
        </Link>
      </section>
    </main>
  );
}
