"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Mountain,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [from, setFrom] = useState("/admin/dashboard");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const fromUrl = p.get("from");
      if (fromUrl) setFrom(fromUrl);
    }
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your administrator email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Sign in failed. Please verify your credentials.");
      }

      router.push(from);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An error occurred while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#17191C] text-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left Cinematic Mount Bromo Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-12 overflow-hidden">
        <Image
          src="/images/bromo/bromo-hero-sunrise.jpg"
          alt="Mount Bromo golden sunrise"
          fill
          priority
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17191C] via-[#17191C]/50 to-[#17191C]/70" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center text-white shadow-lg">
              <Mountain className="w-5 h-5" />
            </div>
            <div>
              <span className="font-heading text-xl font-extrabold tracking-tight text-white">
                Mount Bromo <span className="text-primary-500">Trip</span>
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">
                Operations &amp; CMS Portal
              </p>
            </div>
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-500/20 border border-primary-500/35 text-primary-300 text-[11px] font-bold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            Authorized Staff Only
          </span>
          <h1 className="font-heading text-3xl xl:text-4xl font-extrabold leading-tight mb-3">
            Manage Expeditions, 4WD Fleets &amp; Bookings
          </h1>
          <p className="text-sm text-white/75 leading-relaxed">
            Centralized operations console for Mount Bromo Trip administrators to oversee reservations, tour packages, destinations, editorial content, and customer inquiries.
          </p>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-6 flex flex-col justify-center items-center p-6 sm:p-12 bg-[#FCFAF6] dark:bg-[#17191C]">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-between mb-8">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center text-white">
                <Mountain className="w-5 h-5" />
              </div>
              <span className="font-heading text-lg font-extrabold text-secondary-950 dark:text-white">
                Mount Bromo <span className="text-primary-500">Trip</span>
              </span>
            </Link>
            <Link
              href="/"
              className="text-xs font-bold text-secondary-600 dark:text-secondary-400 hover:text-primary-500 inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Website
            </Link>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-7 sm:p-9 shadow-xl text-secondary-950 dark:text-white">
            <div className="mb-7">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">
                Admin Authentication
              </span>
              <h2 className="font-heading text-2xl font-extrabold mt-1">
                Sign in to Console
              </h2>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                Enter your administrator credentials to access the dashboard.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="font-semibold leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-secondary-700 dark:text-secondary-300 mb-1.5">
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-secondary-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@mountbromotrip.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-secondary-700 dark:text-secondary-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-secondary-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-700 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 mt-2 rounded-xl bg-primary-500 hover:bg-primary-600 disabled:opacity-60 text-white font-bold text-sm transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? "Authenticating..." : "Sign In to Dashboard"}</span>
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-secondary-100 dark:border-[#32363E] flex items-center justify-between text-xs text-secondary-500 dark:text-secondary-400">
              <span>Protected by JWT &amp; RBAC</span>
              <Link href="/" className="font-bold text-primary-600 dark:text-primary-400 hover:underline">
                ← Public Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
