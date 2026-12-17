"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, AlertCircle, Edit3, Save, X } from "lucide-react";
import { AdminCardListSkeleton } from "@/app/component/ui/skeleton";

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("general");
  const [isActive, setIsActive] = useState(true);

  const loadFaqs = () => {
    fetch("/api/faqs?includeInactive=true")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.faqs) {
          setFaqs(data.faqs);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setQuestion("");
    setAnswer("");
    setCategory("general");
    setIsActive(true);
    setError("");
  };

  const handleEdit = (faq: any) => {
    setEditingId(faq.id);
    setQuestion(faq.question || "");
    setAnswer(faq.answer || "");
    setCategory(faq.category || "general");
    setIsActive(faq.isActive ?? true);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleActive = async (faq: any) => {
    try {
      const nextActive = !(faq.isActive ?? true);
      const res = await fetch(`/api/faqs/${faq.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update FAQ status.");
      setFaqs((prev) => prev.map((f) => (f.id === faq.id ? data.faq : f)));
    } catch (err: any) {
      setError(err.message || "Failed to update FAQ status.");
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;

    setSubmitting(true);
    setError("");

    try {
      if (editingId) {
        const res = await fetch(`/api/faqs/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, answer, category, isActive }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update FAQ.");

        setFaqs((prev) => prev.map((f) => (f.id === editingId ? data.faq : f)));
        resetForm();
      } else {
        const res = await fetch("/api/faqs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, answer, category }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to save FAQ.");

        setFaqs([...faqs, data.faq]);
        resetForm();
      }
    } catch (err: any) {
      setError(err.message || "Failed to save FAQ.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this FAQ entry?")) return;

    try {
      const res = await fetch(`/api/faqs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setFaqs(faqs.filter((f) => f.id !== id));
        if (editingId === id) resetForm();
      } else {
        alert("Failed to delete FAQ.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
          Help Center
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-secondary-950 tracking-tight">
          Manage Frequently Asked Questions (FAQ)
        </h1>
        <p className="text-xs sm:text-sm text-secondary-600 mt-1">
          Questions and answers helping travelers understand Mount Bromo tour details before booking.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-4 sm:p-8 border border-secondary-200/80 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-secondary-100 mb-6">
          <h2 className="text-base font-black text-secondary-950 uppercase tracking-wider">
            {editingId ? "Edit Question" : "Add New Question"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-secondary-500 hover:text-secondary-900 inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSaveFaq} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-secondary-800 mb-1.5">Question *</label>
              <input
                type="text"
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. What time does the 4WD jeep sunrise tour depart?"
                className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-secondary-800 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="general">General</option>
                <option value="schedule">Schedule</option>
                <option value="preparation">Preparation</option>
                <option value="booking">Booking</option>
                <option value="safety">Safety</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-secondary-800 mb-1.5">Full Answer *</label>
            <textarea
              required
              rows={3}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Provide a clear and helpful explanation for guests..."
              className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
            ></textarea>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {editingId ? (
              <label className="inline-flex items-center gap-2 text-xs font-bold text-secondary-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary-500"
                />
                <span>Published on Public FAQ Page</span>
              </label>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{submitting ? "Saving..." : editingId ? "Update FAQ" : "Save FAQ"}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-3xl p-4 sm:p-8 border border-secondary-200/80 shadow-xs space-y-4">
        <h2 className="text-base font-black text-secondary-950 uppercase tracking-wider pb-3 border-b border-secondary-100">
          FAQ List ({faqs.length})
        </h2>

        {loading ? (
          <AdminCardListSkeleton count={4} />
        ) : faqs.length === 0 ? (
          <div className="py-12 text-center text-xs text-secondary-400">
            No FAQs saved yet. Add a new question above.
          </div>
        ) : (
          faqs.map((faq) => (
            <div key={faq.id} className="p-4 sm:p-5 rounded-2xl bg-secondary-50 border border-secondary-200/70 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold text-primary-700 uppercase tracking-wider bg-primary-100 px-2 py-0.5 rounded">
                    {faq.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(faq)}
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded cursor-pointer transition ${
                      faq.isActive !== false
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-secondary-200 text-secondary-700 hover:bg-secondary-300"
                    }`}
                    title="Click to toggle visibility"
                  >
                    {faq.isActive !== false ? "Active" : "Hidden"}
                  </button>
                </div>
                <h3 className="font-bold text-sm text-secondary-950">{faq.question}</h3>
                <p className="text-xs text-secondary-600 leading-relaxed">{faq.answer}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(faq)}
                  className="w-8 h-8 rounded-xl bg-primary-100 hover:bg-primary-200 text-primary-800 inline-flex items-center justify-center cursor-pointer transition"
                  title="Edit FAQ"
                >
                  <Edit3 className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(faq.id)}
                  className="w-8 h-8 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 inline-flex items-center justify-center cursor-pointer transition"
                  title="Delete FAQ"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
