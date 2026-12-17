"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Trash2, AlertCircle, Edit3, Save, X } from "lucide-react";
import { Story } from "@/app/lib/stories";
import ImageUpload from "@/app/component/ui/ImageUpload";
import { AdminGallerySkeleton } from "@/app/component/ui/skeleton";

export default function AdminGalleryPage() {
  const [items, setItems] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("sunrise");
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadGallery = () => {
    fetch("/api/gallery")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.items)) {
          setItems(data.items);
        } else {
          setItems([]);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setImage("");
    setCategory("sunrise");
    setCaption("");
    setError("");
  };

  const handleStartEdit = (item: Story) => {
    setEditingId(item.id);
    setTitle(item.title || "");
    setImage(item.image || "");
    setCategory(item.category || "sunrise");
    setCaption(item.caption || "");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !image.trim()) {
      setError("Photo title and image file are required.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      if (editingId) {
        const res = await fetch(`/api/gallery/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            image: image.trim(),
            category,
            caption: caption.trim() || title.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update photo.");

        setItems((prev) => prev.map((it) => (it.id === editingId ? data.item : it)));
        resetForm();
      } else {
        const res = await fetch("/api/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            image: image.trim(),
            category,
            caption: caption.trim() || title.trim(),
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add photo.");

        setItems([data.item, ...items]);
        resetForm();
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this photo moment?")) return;
    setError("");

    try {
      const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete photo.");
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
    } catch (err: any) {
      setError(err.message || "Failed to delete photo.");
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
          Media & Documentation
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-secondary-950 tracking-tight">
          Manage Moments Gallery
        </h1>
        <p className="text-xs sm:text-sm text-secondary-600 mt-1">
          Upload, edit, or delete Mount Bromo documentation photos stored in Supabase Storage.
        </p>
      </div>

      {/* Add / Edit Photo Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-8 border border-secondary-200/80 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-secondary-100 mb-6">
          <h2 className="text-base font-black text-secondary-950 uppercase tracking-wider">
            {editingId ? "Edit Gallery Photo" : "Add New Gallery Photo"}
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
          <div className="p-3.5 mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSavePhoto} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-secondary-800 mb-1.5">Photo Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Golden Sunrise at Mount Penanjakan"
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
                  <option value="sunrise">Sunrise</option>
                  <option value="crater">Bromo Crater</option>
                  <option value="jeep">4WD Jeep Adventure</option>
                  <option value="savanna">Savanna &amp; Sea of Sand</option>
                  <option value="waterfall">Waterfalls</option>
                  <option value="culture">Tengger Culture</option>
                  <option value="destination">Mount Bromo Destinations</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-secondary-800 mb-1.5">Caption / Description</label>
                <textarea
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Brief description of this adventure moment..."
                  className="w-full px-4 py-2 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <ImageUpload
                value={image}
                onChange={(url) => setImage(url)}
                folder="gallery"
                label="Upload Photo File (Supabase Storage)"
                required
                aspectRatio="video"
                helperText="Choose a JPG, PNG, or WebP file from your device (Max 5 MB)."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-xl border border-secondary-200 bg-white hover:bg-secondary-100 text-secondary-700 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-400 text-secondary-950 font-bold text-xs shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{submitting ? "Saving..." : editingId ? "Update Photo" : "Add to Gallery"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Gallery Grid */}
      <div className="bg-white rounded-3xl p-4 sm:p-8 border border-secondary-200/80 shadow-xs">
        <h2 className="text-base font-black text-secondary-950 uppercase tracking-wider pb-3 border-b border-secondary-100 mb-6">
          Active Gallery Photos ({items.length})
        </h2>

        {loading ? (
          <AdminGallerySkeleton count={8} />
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-xs text-secondary-400">
            No gallery photos added yet. Use the form above to add your first photo.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-2xl overflow-hidden aspect-4/3 bg-secondary-100 border border-secondary-200 shadow-2xs"
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 25vw"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/images/bromo/bromo-hero-sunrise.jpg";
                  }}
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary-950/85 via-transparent to-transparent p-3 flex flex-col justify-end">
                  <span className="text-[10px] font-bold uppercase text-primary-300">{item.category}</span>
                  <p className="text-white font-bold text-xs truncate">{item.title}</p>
                </div>
                <div className="absolute top-2 right-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(item)}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-primary-500 text-secondary-900 hover:text-white inline-flex items-center justify-center transition cursor-pointer shadow-sm"
                    title="Edit Gallery Photo"
                  >
                    <Edit3 className="w-3.5 h-3.5 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="w-8 h-8 rounded-full bg-red-600/90 hover:bg-red-600 text-white inline-flex items-center justify-center transition cursor-pointer shadow-sm"
                    title="Delete Gallery Photo"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
