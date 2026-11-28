import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export const dynamic = "force-dynamic";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-[#17191C] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-primary-500/15 border border-primary-500/30 flex items-center justify-center mb-6">
        <Compass className="w-8 h-8 text-primary-500" />
      </div>
      <h1 className="text-7xl font-black text-secondary-950 dark:text-white tracking-tight">404</h1>
      <h2 className="text-xl font-bold text-secondary-800 dark:text-secondary-200 mt-3">Trail Not Found</h2>
      <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-2 max-w-md leading-relaxed">
        The page or expedition route you are looking for doesn&apos;t exist or has been relocated.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm transition shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Mount Bromo Trip</span>
      </Link>
    </div>
  );
}
