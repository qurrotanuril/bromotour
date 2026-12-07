"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, CheckCircle2, Clock, XCircle, AlertCircle, ArrowRight } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { formatCurrency } from "@/lib/utils";
import { getWhatsAppLink } from "@/lib/whatsapp";
import { BookingResultSkeleton } from "@/app/component/ui/skeleton";

export default function BookingLookupPage() {
  const [bookingCode, setBookingCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<any>(null);
  const [error, setError] = useState("");

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingCode.trim()) return;

    setLoading(true);
    setError("");
    setBooking(null);

    try {
      const res = await fetch(`/api/bookings/${bookingCode.trim()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Reservation code not found.");
      }
      setBooking(data.booking);
    } catch (err: any) {
      setError(err.message || "Failed to find reservation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FCFAF6] dark:bg-[#17191C] text-secondary-950 dark:text-[#FCFAF6] min-h-screen pb-24">
      {/* HERO */}
      <section className="relative pt-32 pb-20 bg-[#17191C] flex items-center justify-center text-center">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/bromo/bromo-hero-sunrise.jpg')" }}
        >
          <div className="absolute inset-0 bg-[#17191C]/75"></div>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-3xl sm:text-5xl font-black text-white tracking-tight">
            Check Your Reservation Status
          </h1>
          <p className="text-sm text-white/80 mt-2">
            Enter your booking code to view your reservation details and Mount Bromo trip schedule.
          </p>
        </div>
      </section>

      {/* SEARCH BOX */}
      <div className="max-w-2xl mx-auto px-4 -mt-8 relative z-20">
        <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-8 shadow-xl border border-secondary-200 dark:border-[#32363E]">
          <form onSubmit={handleLookup} className="space-y-4">
            <label className="block text-xs font-black text-secondary-950 dark:text-white uppercase tracking-wider">
              Enter Official Booking Code
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                placeholder="e.g. BRM-20261201-A1B2 or legacy IJN-..."
                className="grow px-4 py-3 bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-secondary-950 dark:text-white rounded-2xl text-sm font-mono font-bold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white font-black text-sm rounded-2xl transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Search className="w-4 h-4" />
                <span>{loading ? "Searching..." : "Track Booking"}</span>
              </button>
            </div>
          </form>

          <p className="mt-4 pt-4 border-t border-secondary-100 dark:border-[#32363E] text-xs text-secondary-500 dark:text-secondary-400">
            Supports both new <span className="font-mono font-bold text-primary-600 dark:text-primary-400">BRM-*</span> codes and historical <span className="font-mono font-bold">IJN-*</span> booking references.
          </p>

          {error && (
            <div className="mt-4 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>

      {/* LOADING SKELETON */}
      {loading && <BookingResultSkeleton />}

      {/* NEW RESERVATION CTA WHEN NO SEARCH PERFORMED */}
      {!loading && !booking && (
        <div className="max-w-2xl mx-auto px-4 mt-8">
          <div className="bg-white/90 dark:bg-[#22252A] backdrop-blur-sm rounded-3xl p-6 border border-secondary-200 dark:border-[#32363E] text-center space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
              Don&apos;t Have a Reservation Yet?
            </span>
            <h2 className="text-lg font-black text-secondary-950 dark:text-white">
              Begin Your Mount Bromo Sunrise Adventure Today
            </h2>
            <p className="text-xs text-secondary-600 dark:text-secondary-400 max-w-md mx-auto">
              Choose from midnight 4WD sunrise expeditions, private family tours, or multi-day East Java overland journeys.
            </p>
            <div className="pt-2">
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs transition shadow-sm"
              >
                <span>Explore Tour Packages Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* SEARCH RESULTS */}
      {booking && (
        <div className="max-w-3xl mx-auto px-4 mt-10">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-secondary-200 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-secondary-100 gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold text-secondary-500 uppercase tracking-wider block">
                    Reservation Details
                  </span>
                  {booking.bookingType === "CUSTOM" && (
                    <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 font-extrabold text-[10px] uppercase">
                      Custom Expedition
                    </span>
                  )}
                </div>
                <h3 className="text-2xl font-black text-secondary-950">{booking.packageName}</h3>
                <span className="text-xs font-mono font-bold text-primary-600 bg-primary-50 px-2.5 py-1 rounded-md inline-block mt-2">
                  {booking.bookingCode}
                </span>
              </div>
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${
                    booking.status === "CONFIRMED"
                      ? "bg-emerald-100 text-emerald-800"
                      : booking.status === "COMPLETED"
                      ? "bg-blue-100 text-blue-800"
                      : booking.status === "CANCELLED"
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {booking.status === "CONFIRMED" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {booking.status === "PENDING" && <Clock className="w-3.5 h-3.5" />}
                  {booking.status === "CANCELLED" && <XCircle className="w-3.5 h-3.5" />}
                  Status: {booking.status}
                </span>
              </div>
            </div>

            {/* Custom Trip Details Card */}
            {booking.customDetails && (() => {
              let parsed: any = null;
              try {
                parsed = typeof booking.customDetails === "string" ? JSON.parse(booking.customDetails) : booking.customDetails;
              } catch {}
              if (!parsed) return null;

              return (
                <div className="mb-6 p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80 text-xs space-y-3">
                  <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 block">
                    Customized Itinerary & Logistics
                  </span>

                  {parsed.destinations && Array.isArray(parsed.destinations) && (
                    <div>
                      <span className="text-secondary-500 text-[10px] font-bold block mb-1">
                        Destinations Included:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {parsed.destinations.map((d: any, idx: number) => (
                          <span
                            key={idx}
                            className="bg-white border border-purple-200 text-purple-950 font-bold px-2.5 py-1 rounded-lg text-xs"
                          >
                            📍 {d.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-purple-200/60">
                    <div>
                      <span className="text-secondary-500 text-[10px] block">Duration:</span>
                      <span className="font-bold text-secondary-900">{parsed.durationName || "1 Day"}</span>
                    </div>
                    <div>
                      <span className="text-secondary-500 text-[10px] block">Transportation:</span>
                      <span className="font-bold text-secondary-900">{parsed.transportName || "Standard Vehicle"}</span>
                    </div>
                    <div>
                      <span className="text-secondary-500 text-[10px] block">Tour Guide:</span>
                      <span className="font-bold text-secondary-900">{parsed.guideName || "Certified Guide"}</span>
                    </div>
                    {parsed.addonsList && parsed.addonsList.length > 0 && (
                      <div>
                        <span className="text-secondary-500 text-[10px] block">Add-ons:</span>
                        <span className="font-bold text-secondary-900">
                          {parsed.addonsList.map((a: any) => a.name).join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mb-6">
              <div className="p-4 rounded-2xl bg-secondary-50 space-y-1">
                <span className="text-secondary-500 block">Customer Name:</span>
                <p className="font-bold text-secondary-950 text-sm">{booking.customerName}</p>
                <p className="text-secondary-600">WhatsApp: {booking.whatsappNumber}</p>
              </div>

              <div className="p-4 rounded-2xl bg-secondary-50 space-y-1">
                <span className="text-secondary-500 block">Departure Date:</span>
                <p className="font-bold text-secondary-950 text-sm">{booking.departureDate}</p>
                <p className="text-secondary-600">Participants: {booking.numParticipants} Person(s)</p>
              </div>

              <div className="p-4 rounded-2xl bg-secondary-50 dark:bg-[#17191C] space-y-1">
                <span className="text-secondary-500 dark:text-secondary-400 block">Pickup Location:</span>
                <p className="font-bold text-secondary-950 dark:text-white text-sm">{booking.pickupLocation || "Malang / Surabaya Area"}</p>
              </div>

              <div className="p-4 rounded-2xl bg-secondary-50 space-y-1">
                <span className="text-secondary-500 block">
                  {booking.bookingType === "CUSTOM" && booking.status === "PENDING"
                    ? "Estimated Tour Cost:"
                    : "Total Tour Price:"}
                </span>
                <p className="font-black text-primary-600 text-base">
                  {formatCurrency(booking.finalPrice || booking.totalPrice)}
                </p>
                {booking.bookingType === "CUSTOM" && booking.status === "PENDING" && (
                  <p className="text-[10px] text-amber-700 font-bold">
                    (Pending coordinator final approval)
                  </p>
                )}
                {booking.bookingType === "CUSTOM" && booking.status === "CONFIRMED" && (
                  <p className="text-[10px] text-emerald-700 font-bold">
                    ✓ Final price verified by coordinator
                  </p>
                )}
              </div>
            </div>

            {booking.adminNotes && (
              <div className="mb-6 p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs">
                <span className="font-bold block mb-1">Coordinator Notes:</span>
                <p>{booking.adminNotes}</p>
              </div>
            )}

            <div className="pt-4 border-t border-secondary-100 dark:border-[#32363E] flex flex-col sm:flex-row gap-3 justify-end">
              <a
                href={getWhatsAppLink(
                  `Hello Mount Bromo Trip Admin! I would like to inquire about my booking with code: *${booking.bookingCode}*. Thank you.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <FaWhatsapp className="w-4 h-4" />
                <span>Contact Admin About This Booking</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
