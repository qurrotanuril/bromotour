import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock, MessageSquare, ArrowRight, Info } from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Mount Bromo Trip collects, stores, masks, and uses traveler inquiry and contact information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C] text-secondary-950 dark:text-[#FCFAF6] pb-24">
      {/* Hero */}
      <section className="relative pt-32 pb-16 bg-[#17191C] text-white overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-500/20 border border-primary-500/35 text-primary-300 text-xs font-bold uppercase tracking-[0.18em] mb-4">
            <Lock className="w-3.5 h-3.5" />
            Data Transparency
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight">
            Privacy{" "}
            <span className="font-editorial italic font-normal text-primary-400">
              Policy
            </span>
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl mt-3 leading-relaxed">
            Clear explanation of what traveler information you share with Mount Bromo Trip during trip inquiries and how it is protected.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-6">
        <div className="rounded-3xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/40 p-6 flex items-start gap-3.5">
          <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-200 leading-relaxed space-y-1">
            <p className="font-bold">Company Registration &amp; Contact Verification Notice</p>
            <p>
              Official corporate entity registration details, data protection officer contacts, and verified physical office details for {COMPANY_INFO.name} are maintained in our operational configuration and will be finalized once official corporate documentation is confirmed.
            </p>
          </div>
        </div>

        <article className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-secondary-700 dark:text-secondary-300">
          <section className="space-y-2">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary-500" />
              <span>1. Information We Collect</span>
            </h2>
            <p>
              When you submit a Trip Inquiry, Custom Trip request, or Contact form on Mount Bromo Trip, we collect only the details you voluntarily provide:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Full name and nationality (for National Park permit estimation and coordination).</li>
              <li>Email address and WhatsApp phone number (so our coordinator can reply to your inquiry).</li>
              <li>Preferred departure date, traveler count, pickup location, and special trip requests.</li>
            </ul>
          </section>

          <section className="space-y-2 pt-4 border-t border-secondary-100 dark:border-[#32363E]">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white">
              2. How We Use Your Information
            </h2>
            <p>
              Your details are used strictly to:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Generate a trackable inquiry/booking reference code (<span className="font-mono font-bold">BRM-*</span>).</li>
              <li>Pre-fill your WhatsApp consultation message so you do not have to re-type your itinerary.</li>
              <li>Allow authorized Mount Bromo Trip coordinators to review requests, adjust quotes, and confirm logistics.</li>
            </ul>
            <p>
              We do not sell or rent customer contact data to third-party marketers.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-secondary-100 dark:border-[#32363E]">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white">
              3. Inquiry Lookup &amp; Data Protection
            </h2>
            <p>
              On the public{" "}
              <Link href="/booking" className="text-primary-600 dark:text-primary-400 font-bold hover:underline">
                Check Status
              </Link>{" "}
              page, sensitive contact fields such as email addresses and phone numbers are masked automatically in API responses so that full personal contact information is not exposed publicly. Administrative access to full inquiry records requires authenticated staff credentials.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-secondary-100 dark:border-[#32363E]">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white">
              4. WhatsApp Communication
            </h2>
            <p>
              Clicking WhatsApp links on this website opens a chat session directly with our configured WhatsApp number via <span className="font-mono text-xs">wa.me</span>. Conversations held inside WhatsApp are also subject to WhatsApp&apos;s own platform privacy terms.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-secondary-100 dark:border-[#32363E]">
            <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white">
              5. Requesting Updates or Deletion
            </h2>
            <p>
              If you would like us to update, correct, or remove an inquiry or contact message you previously submitted, please reach out through our Contact page or via WhatsApp with your reference code.
            </p>
          </section>

          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-xs sm:text-sm font-bold transition"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Contact Our Team</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/terms"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-secondary-200 dark:border-[#32363E] text-secondary-800 dark:text-secondary-200 hover:border-primary-500 text-xs sm:text-sm font-bold transition"
            >
              <span>Read Travel Terms</span>
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
