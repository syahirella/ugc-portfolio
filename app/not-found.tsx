import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-site flex min-h-[80vh] flex-col items-start justify-center gap-6">
      <p className="eyebrow">404</p>
      <h1 className="font-display text-5xl sm:text-7xl">This page wandered off.</h1>
      <Link href="/" className="btn-primary">Back to home</Link>
    </main>
  );
}
