import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ShieldAlert, MessageSquare, ArrowRight, Info } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { COMPANY_INFO } from "@/lib/constants";
import { getWhatsAppLink, WhatsAppTemplates } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Travel Terms & Conditions",
  description:
    "Travel inquiry guidelines, WhatsApp manual confirmation process, weather/park conditions, and traveler responsibilities for Mount Bromo Trip.",
};

export default function TravelTermsPage() {
  const whatsAppHref = getWhatsAppLink(
    WhatsAppTemplates.generalInquiry("Travel Terms & Booking Clarification")
  );

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C] text-secondary-950 dark:text-[#FCFAF6] pb-24">
      {/* Hero */}
      <section className="relative pt-32 pb-16 bg-[#17191C] text-white overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-500/20 border border-primary-500/35 text-primary-300 text-xs font-bold uppercase tracking-[0.18em] mb-4">
            <FileText className="w-3.5 h-3.5" />
            Trip Guidelines
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight">
            Travel Terms &amp;{" "}
            <span className="font-editorial italic font-normal text-primary-400">
              Conditions
            </span>
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl mt-3 leading-relaxed">
            How trip inquiries, manual WhatsApp coordination, Mount Bromo National Park regulations, and schedule changes are handled.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-6">
        <div className="rounded-3xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/40 p-6 flex items-start gap-3.5">
          <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-200 leading-relaxed space-y-1">
            <p className="font-bold">Official Company Details Notice</p>
            <p>
              Formal corporate legal entity details, registered business license numbers, and finalized refund/cancellation schedules are currently subject to confirmation by {COMPANY_INFO.name} management during your WhatsApp consultation.
            </p>
          </div>
        </div>

        <article className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-secondary-700 dark:text-secondary-300">
          <section className="space-y-2">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white">
              1. Inquiry Process &amp; Manual Confirmation
            </h2>
            <p>
              Submitting a form via the website (Trip Inquiry, Tour Package Inquiry, or Custom Package Builder) records your request with a reference code (<span className="font-mono font-bold text-primary-600 dark:text-primary-400">BRM-*</span>) and a <span className="font-bold">PENDING</span> status. Submitting an online inquiry does <span className="font-bold">not</span> constitute instant reservation confirmation or automatic payment.
            </p>
            <p>
              Our coordinator reviews 4WD Land Cruiser availability, pickup routing, National Park ticket quotas, and final itinerary pricing directly with you through WhatsApp. A booking is only considered <span className="font-bold">CONFIRMED</span> after direct agreement with our coordinator and confirmation in the tracking system.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-secondary-100 dark:border-[#32363E]">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white">
              2. Pricing, Quotes &amp; Payment Terms
            </h2>
            <p>
              Any rates displayed on individual tour packages or custom trip estimators serve as reference rates or transparent estimates. Final pricing—including any optional extras, weekend/holiday National Park tariff adjustments, or private pickup extensions—will be stated clearly by our team on WhatsApp before you commit to payment.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-secondary-100 dark:border-[#32363E]">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white">
              3. Rescheduling, Cancellations &amp; Weather / Volcanic Conditions
            </h2>
            <p>
              Mountain weather, fog visibility at sunrise viewpoints, and Bromo Tengger Semeru National Park (TNBTS) trail advisories are governed by natural conditions and local park authorities. In the event of road closures, severe weather, or official volcanic activity restrictions, our coordinator will assist you directly via WhatsApp to arrange schedule adjustments or alternative options.
            </p>
            <p>
              Specific cancellation deadlines, deposit terms, and refund percentages are shared explicitly in writing on WhatsApp prior to confirmation.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-secondary-100 dark:border-[#32363E]">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-primary-500" />
              <span>4. Traveler Preparation &amp; Safety Responsibility</span>
            </h2>
            <p>
              Mount Bromo viewpoints reach elevations around 2,329m–2,770m with pre-dawn temperatures frequently dropping to 4°C–10°C, windy ridges, fine volcanic dust across the Sea of Sand, and approximately 250 steps up to the crater rim. Travelers are advised to inform our coordinator in advance of any respiratory conditions, mobility limitations, or medical concerns, wear warm clothing and sturdy footwear, and follow instructions from your local driver and guide.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-secondary-100 dark:border-[#32363E]">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white">
              5. Questions &amp; Official Assistance
            </h2>
            <p>
              To confirm terms specific to your travel dates or group size, please contact our coordination team directly on WhatsApp or review your inquiry status anytime on the{" "}
              <Link href="/booking" className="text-primary-600 dark:text-primary-400 font-bold hover:underline">
                Track Booking Status
              </Link>{" "}
              page.
            </p>
          </section>

          <div className="pt-4 flex flex-wrap gap-3">
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs sm:text-sm font-bold transition"
            >
              <FaWhatsapp className="w-4 h-4" />
              <span>Clarify Terms via WhatsApp</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-secondary-200 dark:border-[#32363E] text-secondary-800 dark:text-secondary-200 hover:border-primary-500 text-xs sm:text-sm font-bold transition"
            >
              <MessageSquare className="w-4 h-4 text-primary-500" />
              <span>Contact Page</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
