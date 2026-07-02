import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex h-screen flex-col items-center justify-center text-center">
      <p className="text-6xl font-semibold text-accent">404</p>
      <p className="mt-2 text-neutral-500">Halaman tidak ditemukan.</p>
      <Link to="/dashboard" className="btn-primary mt-6">
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
