"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Users,
  Database,
  Server,
  Bell,
  ArrowRight,
} from "lucide-react";
import { AdminDashboardSkeleton } from "@/app/component/ui/skeleton";

export default function SuperAdminSystemPage() {
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [system, setSystem] = useState<any>(null);

  useEffect(() => {
    fetch("/api/system")
      .then((res) => {
        if (res.status === 401 || res.status === 403) {
          setForbidden(true);
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.success) {
          setSystem(data.system);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 pb-12 pt-4">
        <AdminDashboardSkeleton />
      </div>
    );
  }

  if (forbidden || !system) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-500/15 text-red-600 flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-secondary-950">Super Admin Access Required</h1>
        <p className="text-sm text-secondary-600">
          System configuration diagnostics and security logs are restricted exclusively to <strong>SUPER_ADMIN</strong> accounts.
        </p>
      </div>
    );
  }

  const integrationList = [
    { label: "PostgreSQL Pooler (DATABASE_URL)", ok: system.integrations.databaseUrlConfigured },
    { label: "PostgreSQL Direct (DIRECT_URL)", ok: system.integrations.directUrlConfigured },
    { label: "Strong JWT Secret (JWT_SECRET)", ok: system.integrations.jwtSecretConfigured },
    { label: "Resend Email Notifications (RESEND_API_KEY + EMAIL_FROM + ADMIN_NOTIFICATION_EMAIL)", ok: system.integrations.resendEmailConfigured },
    { label: "Google Gemini AI (GEMINI_API_KEY)", ok: system.integrations.geminiApiConfigured },
    { label: "Supabase Storage URL", ok: system.integrations.supabaseUrlConfigured },
    { label: "Supabase Service Role Key", ok: system.integrations.supabaseServiceRoleConfigured },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Super Admin Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-secondary-950 tracking-tight">
            System &amp; Security Overview
          </h1>
          <p className="text-xs sm:text-sm text-secondary-600 mt-1">
            Monitor integration health, staff role counts, and security activity logs without exposing secret values.
          </p>
        </div>

        <Link
          href="/admin/users"
          className="px-5 py-2.5 rounded-2xl bg-primary-500 hover:bg-primary-600 text-white font-black text-xs transition shadow-sm inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Users className="w-4 h-4" />
          <span>Manage Staff &amp; Roles</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-secondary-200/80 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-500">Runtime Environment</span>
          <p className="text-2xl font-black text-secondary-950 mt-2 uppercase">{system.environment}</p>
          <p className="text-xs text-secondary-500 mt-1 truncate">{system.appUrl}</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-secondary-200/80 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-500">Staff Role Split</span>
          <p className="text-2xl font-black text-purple-700 mt-2">
            {system.counts.superAdmins} Super • {system.counts.admins} Admin
          </p>
          <p className="text-xs text-secondary-500 mt-1">{system.counts.activeStaff} active staff total</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-secondary-200/80 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-500">WhatsApp Concierge</span>
          <p className="text-xl font-black text-emerald-700 mt-2 font-mono">{system.whatsappMasked}</p>
          <p className="text-xs text-secondary-500 mt-1">
            {system.whatsappConfigured ? "Active booking target" : "Using fallback number"}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-secondary-200/80 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-500">Database Records</span>
          <p className="text-2xl font-black text-secondary-950 mt-2">{system.counts.bookings} Bookings</p>
          <p className="text-xs text-secondary-500 mt-1">
            {system.counts.packages} packages • {system.counts.destinations} destinations
          </p>
        </div>
      </div>

      {/* Integration & Security Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-secondary-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-secondary-100">
            <Server className="w-5 h-5 text-primary-600" />
            <h2 className="text-base font-black text-secondary-950">Environment &amp; Integration Health</h2>
          </div>

          <div className="space-y-2.5">
            {integrationList.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between p-3 rounded-2xl bg-secondary-50 border border-secondary-200/70 text-xs"
              >
                <span className="font-bold text-secondary-900">{item.label}</span>
                {item.ok ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                    <CheckCircle2 className="w-4 h-4" /> Configured
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-700 font-bold">
                    <AlertTriangle className="w-4 h-4" /> Missing
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Security & Staff Activity Events */}
        <div className="bg-white rounded-3xl p-6 border border-secondary-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-secondary-100">
            <ShieldCheck className="w-5 h-5 text-purple-600" />
            <h2 className="text-base font-black text-secondary-950">Recent System &amp; Staff Events</h2>
          </div>

          {system.securityEvents && system.securityEvents.length > 0 ? (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {system.securityEvents.map((ev: any) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-2xl bg-secondary-50 border border-secondary-200/70 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-secondary-950 flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                      {ev.title}
                    </span>
                    <span className="text-[10px] text-secondary-400">
                      {new Date(ev.createdAt).toLocaleString("en-US")}
                    </span>
                  </div>
                  <p className="text-secondary-600">{ev.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-secondary-400 flex flex-col items-center gap-2">
              <Database className="w-6 h-6 text-secondary-300" />
              <span>No system or staff security events recorded yet.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
