"use client";

import { useEffect } from "react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#17191C] text-white flex flex-col items-center justify-center p-6 text-center">
      <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-500 mb-3">
        Mount Bromo Trip
      </span>
      <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">Something Went Wrong</h2>
      <p className="text-secondary-400 text-sm mb-7 max-w-md leading-relaxed">
        An unexpected error occurred while loading this page. Please try again.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="px-7 py-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm transition cursor-pointer"
      >
        Try Again
      </button>
    </div>
  );
}
