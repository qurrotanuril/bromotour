"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  ShieldCheck,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Save,
  Lock,
} from "lucide-react";
import { AdminTableSkeleton } from "@/app/component/ui/skeleton";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [currentAdmin, setCurrentAdmin] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Modal State
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"ADMIN" | "SUPER_ADMIN">("ADMIN");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [resUsers, resMe] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/auth/me"),
      ]);

      const dataMe = await resMe.json();
      if (dataMe.success) setCurrentAdmin(dataMe.user);

      if (resUsers.status === 403 || resUsers.status === 401) {
        setForbidden(true);
        return;
      }

      const dataUsers = await resUsers.json();
      if (dataUsers.success) setUsers(dataUsers.users || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingUser(null);
    setName("");
    setEmail("");
    setPassword("");
    setPhone("");
    setRole("ADMIN");
    setIsActive(true);
    setError("");
  };

  const openEditModal = (u: any) => {
    setModalMode("edit");
    setEditingUser(u);
    setName(u.name || "");
    setEmail(u.email || "");
    setPassword("");
    setPhone(u.phone || "");
    setRole(u.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN");
    setIsActive(u.isActive ?? true);
    setError("");
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingUser(null);
    setError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (modalMode === "create") {
        if (!name.trim() || !email.trim() || !password) {
          throw new Error("Name, email, and password are required.");
        }
        if (password.length < 8) {
          throw new Error("Password must be at least 8 characters.");
        }

        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, phone, role }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to create staff account.");

        setUsers((prev) => [...prev, data.user]);
        setSuccessMessage(`${data.user.role} account created successfully.`);
      } else if (modalMode === "edit" && editingUser) {
        const payload: any = { name, phone, isActive, role };
        if (password.trim()) {
          if (password.trim().length < 8) {
            throw new Error("Password must be at least 8 characters.");
          }
          payload.password = password.trim();
        }

        const res = await fetch(`/api/users/${editingUser.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update staff account.");

        setUsers((prev) =>
          prev.map((u) => (u.id === editingUser.id ? data.user : u))
        );
        setSuccessMessage("Staff account updated successfully.");
      }

      closeModal();
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, userName: string) => {
    if (currentAdmin?.id === id) {
      alert("You cannot delete your own account while signed in.");
      return;
    }

    if (!confirm(`Delete staff account "${userName}"? They will lose console access immediately.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete staff account.");

      setUsers((prev) => prev.filter((u) => u.id !== id));
      setSuccessMessage("Staff account deleted.");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to delete account.");
    }
  };

  if (forbidden) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-500/15 text-red-600 flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-secondary-950">Super Admin Access Required</h1>
        <p className="text-sm text-secondary-600">
          Only accounts with the <strong>SUPER_ADMIN</strong> role can manage staff accounts and role permissions.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Super Admin Control
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-secondary-950 tracking-tight">
            Staff &amp; Role Access Management
          </h1>
          <p className="text-xs sm:text-sm text-secondary-600 mt-1">
            Create, update, and govern ADMIN and SUPER_ADMIN accounts for Mount Bromo Trip operations.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-2xl bg-primary-500 hover:bg-primary-600 text-white font-black text-xs transition shadow-sm inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff Account</span>
        </button>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage("")} className="text-emerald-700 hover:text-emerald-950 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Security Notice */}
      <div className="p-4 rounded-2xl bg-primary-50/70 border border-primary-200/80 text-secondary-900 text-xs flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Role Separation Policy:</strong> Public registration is disabled. Only <strong>SUPER_ADMIN</strong> users may create or modify staff accounts, assign roles (<code>ADMIN</code> vs <code>SUPER_ADMIN</code>), or deactivate accounts. All passwords are hashed with Bcrypt.
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <AdminTableSkeleton columns={6} rows={4} />
      ) : users.length === 0 ? (
        <div className="bg-white rounded-3xl border border-secondary-200/80 shadow-xs overflow-hidden py-20 text-center text-xs text-secondary-500">
          No staff accounts found.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-secondary-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto -mx-2 sm:mx-0 px-2 sm:px-0">
            <table className="w-full text-left text-xs min-w-[650px]">
              <thead>
                <tr className="bg-secondary-50 border-b border-secondary-100 text-[11px] font-bold text-secondary-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Name &amp; Email</th>
                  <th className="py-4 px-6">Role</th>
                  <th className="py-4 px-6">Phone</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Created</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {users.map((u) => {
                  const isSelf = currentAdmin?.id === u.id;
                  const isSuper = u.role === "SUPER_ADMIN";
                  return (
                    <tr key={u.id} className="hover:bg-secondary-50/60 transition">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full text-white font-black flex items-center justify-center shrink-0 text-xs ${isSuper ? "bg-purple-700" : "bg-secondary-950"}`}>
                            {u.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-sm text-secondary-950">{u.name}</p>
                              {isSelf && (
                                <span className="px-2 py-0.5 rounded-full bg-primary-100 text-primary-800 text-[10px] font-extrabold">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-secondary-500">{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            isSuper
                              ? "bg-purple-100 text-purple-800"
                              : "bg-secondary-900 text-white"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-secondary-700 font-medium">
                        {u.phone || "-"}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            u.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {u.isActive ? "✓ Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-secondary-500">
                        {new Date(u.createdAt).toLocaleDateString("en-US")}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap align-middle">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="w-8 h-8 rounded-xl bg-primary-100 hover:bg-primary-200 text-primary-800 inline-flex items-center justify-center transition cursor-pointer shrink-0"
                            title="Edit Account"
                          >
                            <Edit3 className="w-4 h-4 shrink-0" />
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => handleDelete(u.id, u.name)}
                              className="w-8 h-8 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 inline-flex items-center justify-center transition cursor-pointer shrink-0"
                              title="Delete Account"
                            >
                              <Trash2 className="w-4 h-4 shrink-0" />
                            </button>
                          )}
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

      {/* CREATE / EDIT MODAL */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 bg-secondary-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-secondary-200 shadow-2xl relative my-8 text-secondary-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-secondary-100 mb-6">
              <h2 className="text-xl font-black text-secondary-950">
                {modalMode === "create" ? "Add Staff Account" : `Edit Account: ${editingUser?.name}`}
              </h2>
              <button onClick={closeModal} className="p-2 rounded-full hover:bg-secondary-100 text-secondary-500 cursor-pointer">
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
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Budi Coordinator"
                  className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-secondary-800 mb-1.5">
                  Email Address {modalMode === "create" && "*"}
                </label>
                <input
                  type="email"
                  required={modalMode === "create"}
                  disabled={modalMode === "edit"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@mountbromotrip.com"
                  className={`w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    modalMode === "edit" ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-secondary-800 mb-1.5">
                    Role *
                  </label>
                  <select
                    value={role}
                    disabled={modalMode === "edit" && editingUser?.id === currentAdmin?.id}
                    onChange={(e) => setRole(e.target.value === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN")}
                    className="w-full px-3 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs font-bold text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-60"
                  >
                    <option value="ADMIN">ADMIN (Operational)</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN (System)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-secondary-800 mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="6281234567890"
                    className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-secondary-800 mb-1.5">
                  {modalMode === "create" ? "Password *" : "Reset Password (leave blank to keep current)"}
                </label>
                <input
                  type="password"
                  required={modalMode === "create"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-xl text-xs text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {modalMode === "edit" && editingUser?.id !== currentAdmin?.id && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                  />
                  <label htmlFor="isActive" className="text-xs font-bold text-secondary-800 cursor-pointer">
                    Account Active (Permit Console Login)
                  </label>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t border-secondary-100">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2.5 rounded-xl border border-secondary-200 bg-white hover:bg-secondary-100 text-secondary-700 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{submitting ? "Saving..." : "Save Account"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
