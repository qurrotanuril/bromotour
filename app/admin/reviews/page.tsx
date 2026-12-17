"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Star,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Edit3,
  Eye,
  Search,
  X,
  Save,
} from "lucide-react";
import ImageUpload from "@/app/component/ui/ImageUpload";
import { AdminTableSkeleton } from "@/app/component/ui/skeleton";
import { safeJsonParse } from "@/lib/utils";

interface PackageOption {
  id: string;
  title: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<"ALL" | "APPROVED" | "PENDING">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Detail View Modal
  const [detailReview, setDetailReview] = useState<any | null>(null);

  // Create / Edit Modal State
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingReview, setEditingReview] = useState<any>(null);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [tripPackageId, setTripPackageId] = useState("");
  const [isApproved, setIsApproved] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = () => {
    setPageError("");
    Promise.all([
      fetch("/api/reviews?all=true", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/trips?includeInactive=true", { cache: "no-store" })
        .then((r) => r.json())
        .catch(() => null),
    ])
      .then(([revData, pkgData]) => {
        if (revData?.success && Array.isArray(revData.reviews)) {
          setReviews(revData.reviews);
        } else {
          setPageError(revData?.error || "Gagal memuat data ulasan.");
        }
        if (pkgData?.success && Array.isArray(pkgData.packages)) {
          setPackages(
            pkgData.packages.map((p: { id: string; title: string }) => ({
              id: p.id,
              title: p.title,
            }))
          );
        }
      })
      .catch(() => setPageError("Gagal terhubung ke server untuk memuat ulasan."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingReview(null);
    setAuthorName("");
    setRating(5);
    setComment("");
    setPhotoUrl("");
    setTripPackageId("");
    setIsApproved(true);
    setError("");
  };

  const openEditModal = (rev: any) => {
    setModalMode("edit");
    setEditingReview(rev);
    setAuthorName(rev.authorName || "");
    setRating(rev.rating || 5);
    setComment(rev.comment || "");
    const photos = safeJsonParse<string[]>(rev.photoUrls, []);
    setPhotoUrl(photos[0] || "");
    setTripPackageId(rev.tripPackageId || rev.tripPackage?.id || "");
    setIsApproved(rev.isApproved ?? true);
    setError("");
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingReview(null);
    setError("");
  };

  const handleToggleApprove = async (id: string, currentStatus: boolean) => {
    setPageError("");
    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isApproved: !currentStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengubah status publikasi ulasan.");
      }

      setReviews((prev) =>
        prev.map((r) => (r.id === id ? data.review : r))
      );
      setDetailReview((prev: any) => (prev?.id === id ? data.review : prev));
      setSuccessMessage(
        `Status ulasan berhasil diubah menjadi ${
          !currentStatus ? "Disetujui (Tampil di Homepage)" : "Tidak Ditampilkan (Menunggu)"
        }.`
      );
      setTimeout(() => setSuccessMessage(""), 3500);
    } catch (err: unknown) {
      setPageError(err instanceof Error ? err.message : "Gagal mengubah status ulasan.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) {
      setError("Nama pembuat ulasan dan komentar wajib diisi.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      if (modalMode === "create") {
        const res = await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            authorName: authorName.trim(),
            rating,
            comment: comment.trim(),
            photoUrls: photoUrl ? [photoUrl] : [],
            tripPackageId: tripPackageId || null,
            isApproved,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || "Gagal menambahkan ulasan.");

        setReviews((prev) => [data.review, ...prev]);
        setSuccessMessage("Ulasan berhasil ditambahkan!");
      } else if (modalMode === "edit" && editingReview) {
        const res = await fetch(`/api/reviews/${editingReview.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            authorName: authorName.trim(),
            rating,
            comment: comment.trim(),
            photoUrls: photoUrl ? [photoUrl] : [],
            tripPackageId: tripPackageId || null,
            isApproved,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || "Gagal memperbarui ulasan.");

        setReviews((prev) =>
          prev.map((r) => (r.id === editingReview.id ? data.review : r))
        );
        setDetailReview((prev: any) => (prev?.id === editingReview.id ? data.review : prev));
        setSuccessMessage("Ulasan berhasil diperbarui!");
      }

      closeModal();
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan ulasan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, author: string) => {
    if (!confirm(`Hapus ulasan dari "${author}" secara permanen?`)) return;
    setPageError("");

    try {
      const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menghapus ulasan.");
      }

      setReviews((prev) => prev.filter((r) => r.id !== id));
      if (detailReview?.id === id) setDetailReview(null);
      setSuccessMessage("Ulasan berhasil dihapus.");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: unknown) {
      setPageError(err instanceof Error ? err.message : "Gagal menghapus ulasan.");
    }
  };

  const filtered = reviews.filter((r) => {
    const matchesStatus =
      filterStatus === "ALL" ||
      (filterStatus === "APPROVED" && r.isApproved) ||
      (filterStatus === "PENDING" && !r.isApproved);
    const matchesSearch =
      r.authorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.comment?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.tripPackage?.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const approvedCount = reviews.filter((r) => r.isApproved).length;
  const pendingCount = reviews.filter((r) => !r.isApproved).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
            Ulasan &amp; Testimoni
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-secondary-950 tracking-tight">
            Kelola Customer Reviews
          </h1>
          <p className="text-xs sm:text-sm text-secondary-600 mt-1">
            Moderasi, lihat detail, setujui atau sembunyikan ulasan wisatawan yang tampil di halaman depan.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-2xl bg-primary-500 hover:bg-primary-400 text-secondary-950 font-black text-xs transition shadow-sm inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Ulasan Baru</span>
        </button>
      </div>

      {/* Feedback Notifications */}
      {pageError && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{pageError}</span>
          </div>
          <button type="button" onClick={() => setPageError("")} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
          <button type="button" onClick={() => setSuccessMessage("")} className="text-emerald-700 hover:text-emerald-950 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-secondary-200 shadow-xs">
        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { label: `Semua (${reviews.length})`, val: "ALL" },
            { label: `Disetujui (${approvedCount})`, val: "APPROVED" },
            { label: `Menunggu (${pendingCount})`, val: "PENDING" },
          ].map((tab) => (
            <button
              key={tab.val}
              type="button"
              onClick={() => setFilterStatus(tab.val as "ALL" | "APPROVED" | "PENDING")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                filterStatus === tab.val
                  ? "bg-secondary-950 text-white shadow-2xs"
                  : "bg-secondary-50 text-secondary-700 hover:bg-secondary-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-secondary-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, paket, atau isi ulasan..."
            className="w-full pl-10 pr-4 py-2 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <AdminTableSkeleton columns={5} rows={5} />
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-secondary-200/80 shadow-xs overflow-hidden py-20 text-center text-xs text-secondary-500">
          Tidak ada ulasan pada kategori ini.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-secondary-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="bg-secondary-50 border-b border-secondary-100 text-[11px] font-bold text-secondary-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Wisatawan</th>
                  <th className="py-4 px-6">Rating</th>
                  <th className="py-4 px-6">Komentar / Ulasan</th>
                  <th className="py-4 px-6 text-center">Status Publikasi</th>
                  <th className="py-4 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {filtered.map((rev) => {
                  const photos = safeJsonParse<string[]>(rev.photoUrls, []);
                  const avatar = photos[0];
                  return (
                    <tr key={rev.id} className="hover:bg-secondary-50/60 transition">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          {avatar ? (
                            <Image
                              src={avatar}
                              alt={rev.authorName}
                              width={40}
                              height={40}
                              unoptimized
                              className="w-10 h-10 rounded-full object-cover border border-secondary-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-800 font-black flex items-center justify-center shrink-0 text-xs">
                              {rev.authorName.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-sm text-secondary-950">{rev.authorName}</p>
                            <span className="text-[10px] text-secondary-400">
                              {new Date(rev.createdAt).toLocaleDateString("id-ID")}
                              {rev.tripPackage?.title ? ` • ${rev.tripPackage.title}` : ""}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center text-amber-500 gap-1 font-bold">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span>{rev.rating}.0</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-secondary-700 leading-relaxed max-w-md">
                        <p className="line-clamp-2">&ldquo;{rev.comment}&rdquo;</p>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleApprove(rev.id, rev.isApproved)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition ${
                            rev.isApproved
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                          }`}
                          title="Klik untuk menyetujui atau menyembunyikan ulasan"
                        >
                          {rev.isApproved ? "✓ Disetujui (Tampil)" : "⏳ Tidak Ditampilkan"}
                        </button>
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap align-middle">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailReview(rev)}
                            className="w-8 h-8 rounded-xl bg-secondary-100 hover:bg-secondary-200 text-secondary-700 hover:text-secondary-950 inline-flex items-center justify-center transition cursor-pointer shrink-0"
                            title="Lihat Detail Ulasan"
                          >
                            <Eye className="w-4 h-4 shrink-0" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(rev)}
                            className="w-8 h-8 rounded-xl bg-primary-100 hover:bg-primary-200 text-primary-800 hover:text-primary-950 inline-flex items-center justify-center transition cursor-pointer shrink-0"
                            title="Sunting Ulasan"
                          >
                            <Edit3 className="w-4 h-4 shrink-0" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(rev.id, rev.authorName)}
                            className="w-8 h-8 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 inline-flex items-center justify-center transition cursor-pointer shrink-0"
                            title="Hapus Ulasan"
                          >
                            <Trash2 className="w-4 h-4 shrink-0" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW DETAIL MODAL */}
      {detailReview && (
        <div
          className="fixed inset-0 z-50 bg-secondary-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setDetailReview(null)}
        >
          <div
            className="bg-white rounded-3xl p-5 sm:p-7 max-w-lg w-full border border-secondary-200 shadow-2xl relative my-auto text-secondary-950 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-secondary-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600">
                  Detail Ulasan Pelanggan
                </span>
                <h2 className="text-lg font-black text-secondary-950">{detailReview.authorName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailReview(null)}
                className="p-2 rounded-full hover:bg-secondary-100 text-secondary-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {(() => {
                  const detailAvatar = safeJsonParse<string[]>(detailReview.photoUrls, [])[0];
                  return detailAvatar ? (
                    <Image
                      src={detailAvatar}
                      alt={detailReview.authorName}
                      width={52}
                      height={52}
                      unoptimized
                      className="w-13 h-13 rounded-full object-cover border border-secondary-200 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-800 font-black flex items-center justify-center shrink-0 text-sm">
                      {detailReview.authorName.slice(0, 2).toUpperCase()}
                    </div>
                  );
                })()}
                <div>
                  <div className="flex items-center gap-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= detailReview.rating ? "fill-amber-400 text-amber-400" : "text-secondary-300"
                        }`}
                      />
                    ))}
                    <span className="ml-1 text-xs font-bold text-secondary-700">{detailReview.rating}/5</span>
                  </div>
                  <p className="text-[11px] text-secondary-500 mt-0.5">
                    Tanggal: {new Date(detailReview.createdAt).toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                  detailReview.isApproved
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {detailReview.isApproved ? "✓ Disetujui (Publik)" : "⏳ Belum Disetujui"}
              </span>
            </div>

            {detailReview.tripPackage?.title && (
              <div className="px-3.5 py-2 rounded-xl bg-secondary-50 border border-secondary-200 text-xs">
                <span className="text-secondary-500">Paket Terkait: </span>
                <span className="font-bold text-secondary-950">{detailReview.tripPackage.title}</span>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-secondary-50 border border-secondary-200">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary-400 mb-1.5">
                Isi Ulasan Lengkap
              </p>
              <p className="text-sm text-secondary-800 leading-relaxed whitespace-pre-line">
                &ldquo;{detailReview.comment}&rdquo;
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-secondary-100">
              <button
                type="button"
                onClick={() => handleToggleApprove(detailReview.id, detailReview.isApproved)}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                  detailReview.isApproved
                    ? "bg-amber-100 hover:bg-amber-200 text-amber-900"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white"
                }`}
              >
                {detailReview.isApproved ? "Batalkan Publikasi / Sembunyikan" : "Setujui & Tampilkan di Homepage"}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = detailReview;
                    setDetailReview(null);
                    openEditModal(target);
                  }}
                  className="px-4 py-2 rounded-xl bg-primary-500 hover:bg-primary-400 text-secondary-950 text-xs font-bold cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(detailReview.id, detailReview.authorName)}
                  className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 bg-secondary-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-3xl p-5 sm:p-7 max-w-lg w-full border border-secondary-200 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto text-secondary-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-secondary-100 mb-6">
              <h2 className="text-xl font-black text-secondary-950">
                {modalMode === "create" ? "Tambah Ulasan Baru" : "Sunting Ulasan"}
              </h2>
              <button type="button" onClick={closeModal} className="p-2 rounded-full hover:bg-secondary-100 text-secondary-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-secondary-800 mb-1.5">
                  Nama Wisatawan *
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Contoh: Sarah Jenkins / Budi Santoso"
                  className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {packages.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-secondary-800 mb-1.5">
                    Paket Wisata Terkait (Opsional)
                  </label>
                  <select
                    value={tripPackageId}
                    onChange={(e) => setTripPackageId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Umum / Tanpa Paket Spesifik</option>
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-secondary-800 mb-1.5">
                  Rating Bintang (1 - 5)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer transition transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-secondary-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-secondary-600 ml-2">
                    {rating} dari 5 Bintang
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-secondary-800 mb-1.5">
                  Komentar / Pengalaman Wisata *
                </label>
                <textarea
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tuliskan ulasan autentik mengenai pemandu, armada, dan pemandangan..."
                  className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <ImageUpload
                  value={photoUrl}
                  onChange={(url) => setPhotoUrl(url)}
                  folder="avatars"
                  label="Foto Wisatawan (Opsional)"
                  aspectRatio="square"
                  helperText="Upload foto profil wisatawan atau avatar (Maks. 5 MB)."
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isApproved"
                  checked={isApproved}
                  onChange={(e) => setIsApproved(e.target.checked)}
                  className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="isApproved" className="text-xs font-bold text-secondary-800 cursor-pointer">
                  Publikasikan ulasan ini di homepage (Status Disetujui)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-secondary-100">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2.5 rounded-xl border border-secondary-200 bg-white hover:bg-secondary-100 text-secondary-700 font-bold text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-400 text-secondary-950 font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{submitting ? "Menyimpan..." : "Simpan Ulasan"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
