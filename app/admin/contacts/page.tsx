"use client";

import { useState, useEffect } from "react";
import { Mail, Trash2, CheckCircle2 } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { AdminCardListSkeleton } from "@/app/component/ui/skeleton";

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadContacts = () => {
    fetch("/api/contacts")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setContacts(data.contacts || []);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const handleUpdateStatus = async (id: string, status: "UNREAD" | "READ" | "REPLIED") => {
    try {
      const res = await fetch(`/api/contacts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setContacts((prev) =>
          prev.map((c) => (c.id === id ? { ...c, status } : c))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete contact message from "${name}"?`)) return;

    try {
      const res = await fetch(`/api/contacts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setContacts((prev) => prev.filter((c) => c.id !== id));
      } else {
        alert("Failed to delete contact message.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
            Inbox
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-secondary-950 tracking-tight">
            Contact Messages &amp; Inquiries
          </h1>
          <p className="text-xs sm:text-sm text-secondary-600 mt-1">
            Inquiries and questions submitted by visitors through the website contact form.
          </p>
        </div>

        <span className="text-xs font-bold bg-secondary-100 text-secondary-800 px-3 py-1 rounded-full self-start sm:self-auto">
          {contacts.length} Inbound Messages
        </span>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-secondary-200/80 shadow-xs">
        {loading ? (
          <AdminCardListSkeleton count={4} />
        ) : contacts.length === 0 ? (
          <div className="py-20 text-center text-xs text-secondary-400">
            No contact messages received yet.
          </div>
        ) : (
          <div className="space-y-4">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="p-5 sm:p-6 rounded-2xl bg-secondary-50 border border-secondary-200/80 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-secondary-200/60 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-secondary-950">{c.name}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          c.status === "REPLIED"
                            ? "bg-emerald-100 text-emerald-800"
                            : c.status === "READ"
                            ? "bg-sky-100 text-sky-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {c.status || "UNREAD"}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-secondary-500 mt-0.5">
                      <span>Email: {c.email}</span>
                      {c.phone && <span>• Phone: {c.phone}</span>}
                    </div>
                  </div>
                  <span className="text-[10px] text-secondary-400">
                    {new Date(c.createdAt).toLocaleString("en-US")}
                  </span>
                </div>

                <div>
                  <span className="text-xs font-bold text-primary-700 block mb-1">
                    Subject: {c.subject}
                  </span>
                  <p className="text-xs sm:text-sm text-secondary-700 leading-relaxed bg-white p-4 rounded-xl border border-secondary-200/60">
                    &ldquo;{c.message}&rdquo;
                  </p>
                </div>

                <div className="flex flex-wrap justify-between items-center gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    {c.status !== "READ" && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(c.id, "READ")}
                        className="px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-800 font-bold text-[11px] transition cursor-pointer"
                      >
                        Mark as Read
                      </button>
                    )}
                    {c.status !== "REPLIED" && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(c.id, "REPLIED")}
                        className="px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-[11px] inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Mark Replied
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id, c.name)}
                      className="w-8 h-8 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center transition cursor-pointer shrink-0"
                      title="Delete Message"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                    </button>
                    <a
                      href={`mailto:${c.email}?subject=Reply:%20${encodeURIComponent(c.subject)}`}
                      onClick={() => handleUpdateStatus(c.id, "REPLIED")}
                      className="px-4 py-2 rounded-xl bg-secondary-950 hover:bg-secondary-900 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition shrink-0"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>Reply via Email</span>
                    </a>
                    {c.phone && (
                      <a
                        href={`https://wa.me/${c.phone.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleUpdateStatus(c.id, "REPLIED")}
                        className="px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition shrink-0"
                      >
                        <FaWhatsapp className="w-3.5 h-3.5 shrink-0" />
                        <span>Chat via WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
