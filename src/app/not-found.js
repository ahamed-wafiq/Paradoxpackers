import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="py-24 bg-surface">
      <div className="container-shell text-center max-w-lg">
        <p className="font-display text-6xl font-extrabold text-amber-500 mb-3">404</p>
        <h1 className="font-display text-3xl font-bold text-navy-800 mb-3">
          Page Not Found
        </h1>
        <p className="text-slate-600 mb-7">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link href="/" className="btn-primary">
          Return to Homepage
        </Link>
      </div>
    </section>
  );
}
