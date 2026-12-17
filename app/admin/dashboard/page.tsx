"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Compass,
  DollarSign,
  Clock,
  Plus,
  ArrowRight,
  Search,
  MapPin,
  Users,
  TrendingUp,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { AdminDashboardSkeleton } from "@/app/component/ui/skeleton";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  CONFIRMED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  COMPLETED: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
  CANCELLED: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
};

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [destinations, setDestinations] = useState<any[]>([]);
  const [currentUserRole, setCurrentUserRole] = useState<string>("ADMIN");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    Promise.all([
      fetch("/api/bookings").then((r) => r.json()),
      fetch("/api/trips?includeInactive=true").then((r) => r.json()),
      fetch("/api/destinations").then((r) => r.json()),
      fetch("/api/auth/me").then((r) => r.json()),
    ])
      .then(([dataBookings, dataTrips, dataDestinations, dataMe]) => {
        if (dataBookings.success) setBookings(dataBookings.bookings || []);
        if (dataTrips.success) setPackages(dataTrips.packages || []);
        if (dataDestinations.success) setDestinations(dataDestinations.destinations || []);
        if (dataMe.success && dataMe.user?.role) setCurrentUserRole(dataMe.user.role);
      })
      .catch((e) => console.error("Dashboard fetch error:", e))
      .finally(() => setLoading(false));
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status } : b))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED");
  const paidBookings = bookings.filter((b) => b.paymentStatus === "PAID" && b.status !== "CANCELLED");
  const pendingBookings = bookings.filter((b) => b.status === "PENDING");
  const cancelledBookings = bookings.filter((b) => b.status === "CANCELLED");
  const totalRevenue = paidBookings.reduce((sum, b) => sum + (Number(b.finalPrice ?? b.totalPrice) || 0), 0);
  const totalTravelers = confirmedBookings.reduce((sum, b) => sum + (Number(b.numParticipants) || 1), 0);

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === "ALL" || b.status === statusFilter;
    const matchesSearch =
      searchQuery === "" ||
      b.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.bookingCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.packageName?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="space-y-8 pb-12 pt-4">
        <AdminDashboardSkeleton />
      </div>
    );
  }

  const totalCount = Math.max(1, bookings.length);
  const statusBars = [
    { label: "Confirmed / Completed", count: confirmedBookings.length, color: "bg-emerald-500" },
    { label: "Pending Review", count: pendingBookings.length, color: "bg-primary-500" },
    { label: "Cancelled", count: cancelledBookings.length, color: "bg-red-500" },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">
            Operations Overview
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Mount Bromo Trip Console
          </h1>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">
            Real-time reservations, expedition catalog, and destination insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/trips/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Tour Package</span>
          </Link>
          <Link
            href="/admin/destinations/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] hover:border-primary-500 text-xs font-bold transition"
          >
            <MapPin className="w-4 h-4 text-primary-500" />
            <span>Add Destination</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
              Total Bookings
            </span>
            <div className="w-9 h-9 rounded-xl bg-primary-500/10 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading text-3xl font-extrabold">{bookings.length}</p>
          <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
            {totalTravelers} confirmed travelers
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
              Pending Bookings
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading text-3xl font-extrabold">{pendingBookings.length}</p>
          <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
            Awaiting confirmation
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
              Paid Revenue
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-extrabold truncate">
            {formatCurrency(totalRevenue)}
          </p>
          <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
            From {paidBookings.length} paid trips ({confirmedBookings.length} confirmed)
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
              Catalog Inventory
            </span>
            <div className="w-9 h-9 rounded-xl bg-primary-500/10 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading text-3xl font-extrabold">{packages.length}</p>
          <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
            Packages • {destinations.length} destinations
          </p>
        </div>
      </div>

      {/* Booking Status Breakdown + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-heading text-base font-extrabold flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary-500" />
                Booking Status Distribution
              </h2>
              <p className="text-xs text-secondary-500 dark:text-secondary-400">
                Live breakdown from database reservations
              </p>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-1"
            >
              Manage All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {statusBars.map((bar) => {
              const pct = Math.round((bar.count / totalCount) * 100);
              return (
                <div key={bar.label}>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span>{bar.label}</span>
                    <span className="text-secondary-500 dark:text-secondary-400">
                      {bar.count} ({bookings.length === 0 ? 0 : pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-secondary-100 dark:bg-[#17191C] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${bar.color} transition-all duration-500`}
                      style={{ width: `${bookings.length === 0 ? 0 : pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-heading text-base font-extrabold mb-1">Quick Management</h2>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-4">
              Jump directly to key CMS &amp; operations modules
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: "Reservations", href: "/admin/bookings", icon: Calendar },
                { label: "Tour Packages", href: "/admin/trips", icon: Compass },
                { label: "Destinations", href: "/admin/destinations", icon: MapPin },
                ...(currentUserRole === "SUPER_ADMIN"
                  ? [{ label: "Admin Accounts", href: "/admin/users", icon: Users }]
                  : []),
              ].map((q) => {
                const Icon = q.icon;
                return (
                  <Link
                    key={q.href}
                    href={q.href}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] hover:border-primary-500 text-xs font-bold transition"
                  >
                    <Icon className="w-4 h-4 text-primary-500 shrink-0" />
                    <span className="truncate">{q.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-secondary-200 dark:border-[#32363E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-extrabold">Recent Bookings</h2>
            <p className="text-xs text-secondary-500 dark:text-secondary-400">
              Latest customer reservations and status updates
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-secondary-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guest or code..."
                className="h-9 pl-9 pr-3 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-xs focus:outline-none focus:border-primary-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-xs font-semibold focus:outline-none focus:border-primary-500"
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-secondary-50 dark:bg-[#17191C] text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3.5 font-bold">Code</th>
                <th className="px-6 py-3.5 font-bold">Guest</th>
                <th className="px-6 py-3.5 font-bold">Package</th>
                <th className="px-6 py-3.5 font-bold">Departure</th>
                <th className="px-6 py-3.5 font-bold">Total</th>
                <th className="px-6 py-3.5 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100 dark:divide-[#32363E]">
              {filteredBookings.slice(0, 8).map((b) => (
                <tr key={b.id} className="hover:bg-secondary-50/70 dark:hover:bg-[#17191C]/50 transition">
                  <td className="px-6 py-4 font-mono font-bold text-primary-600 dark:text-primary-400">
                    {b.bookingCode}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold">{b.customerName}</p>
                    <p className="text-[11px] text-secondary-500 dark:text-secondary-400">{b.whatsappNumber}</p>
                  </td>
                  <td className="px-6 py-4 max-w-[220px] truncate">{b.packageName}</td>
                  <td className="px-6 py-4">{b.departureDate}</td>
                  <td className="px-6 py-4 font-bold">{formatCurrency(Number(b.totalPrice) || 0)}</td>
                  <td className="px-6 py-4">
                    <select
                      value={b.status}
                      onChange={(e) => handleUpdateStatus(b.id, e.target.value)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer focus:outline-none ${
                        STATUS_STYLE[b.status] || "bg-secondary-100 text-secondary-700"
                      }`}
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-secondary-500 dark:text-secondary-400">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-secondary-100 dark:divide-[#32363E]">
          {filteredBookings.slice(0, 8).map((b) => (
            <div key={b.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-primary-600 dark:text-primary-400">
                  {b.bookingCode}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    STATUS_STYLE[b.status] || ""
                  }`}
                >
                  {b.status}
                </span>
              </div>
              <p className="text-sm font-bold">{b.customerName}</p>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 truncate">{b.packageName}</p>
              <div className="flex items-center justify-between text-xs pt-1">
                <span>{b.departureDate}</span>
                <span className="font-bold">{formatCurrency(Number(b.totalPrice) || 0)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
