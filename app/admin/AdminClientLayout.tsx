"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Compass,
  HelpCircle,
  BookOpen,
  Menu,
  X,
  Bell,
  Calendar,
  Image as ImageIcon,
  Mail,
  ExternalLink,
  MapPin,
  Star,
  Users,
  LogOut,
  Mountain,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Settings2,
} from "lucide-react";
import ThemeToggle from "@/app/component/ui/themeToggle";

interface SidebarGroup {
  group: string;
  superAdminOnly?: boolean;
  items: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[];
}

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    group: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    group: "TOUR MANAGEMENT",
    items: [
      { label: "Bookings", href: "/admin/bookings", icon: Calendar },
      { label: "Tour Packages", href: "/admin/trips", icon: Compass },
      { label: "Destinations", href: "/admin/destinations", icon: MapPin },
    ],
  },
  {
    group: "CONTENT MANAGEMENT",
    items: [
      { label: "Gallery", href: "/admin/gallery", icon: ImageIcon },
      { label: "Blog Articles", href: "/admin/blog", icon: BookOpen },
      { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
    ],
  },
  {
    group: "COMMUNICATION",
    items: [
      { label: "Contacts", href: "/admin/contacts", icon: Mail },
      { label: "Notifications", href: "/admin/notifications", icon: Bell },
      { label: "Reviews", href: "/admin/reviews", icon: Star },
    ],
  },
  {
    group: "SUPER ADMIN",
    superAdminOnly: true,
    items: [
      { label: "Staff & Roles", href: "/admin/users", icon: Users },
      { label: "System & Security", href: "/admin/system", icon: Settings2 },
    ],
  },
];

export default function AdminClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [currentAdmin, setCurrentAdmin] = useState<any>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isLoginPage = pathname === "/admin/login";
  const isSuperAdmin = currentAdmin?.role === "SUPER_ADMIN";
  const visibleSidebarGroups = SIDEBAR_GROUPS.filter(
    (g) => !g.superAdminOnly || isSuperAdmin
  );

  useEffect(() => {
    if (isLoginPage) return;
    fetch("/api/auth/me")
      .then((res) => {
        if (!res.ok) {
          router.push(`/admin/login?from=${encodeURIComponent(pathname)}`);
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data && data.success && data.user) {
          setCurrentAdmin(data.user);
        }
      })
      .catch(() => {});
  }, [pathname, router, isLoginPage]);

  const loadNotifications = useCallback(() => {
    if (isLoginPage) return;
    fetch("/api/notifications")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }
      })
      .catch(() => {});
  }, [isLoginPage]);

  useEffect(() => {
    if (isLoginPage) return;
    loadNotifications();
    const interval = setInterval(loadNotifications, 20000);
    return () => clearInterval(interval);
  }, [pathname, isLoginPage, loadNotifications]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleMarkAsRead = async (id: string, link?: string) => {
    await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setUnreadCount((prev) => Math.max(0, prev - 1));
    setIsNotifOpen(false);
    if (link) router.push(link);
  };

  const handleLogout = async () => {
    if (!confirm("Are you sure you want to log out from the admin console?")) return;
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (e) {
      console.error("Logout error:", e);
      router.push("/admin/login");
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C] text-secondary-950 dark:text-[#FCFAF6] flex flex-col antialiased">
      {/* Top SaaS Header */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-[#22252A]/95 backdrop-blur-md border-b border-secondary-200 dark:border-[#32363E] px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-xl border border-secondary-200 dark:border-[#32363E] text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-[#17191C] lg:hidden cursor-pointer shrink-0"
            aria-label="Open admin navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-2 rounded-xl border border-secondary-200 dark:border-[#32363E] text-secondary-600 dark:text-secondary-400 hover:text-primary-500 hover:border-primary-500/40 transition cursor-pointer shrink-0"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          <Link href="/admin/dashboard" className="flex items-center gap-2.5 truncate">
            <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center text-white shrink-0">
              <Mountain className="w-4 h-4" />
            </div>
            <span className="font-heading text-base sm:text-lg font-extrabold tracking-tight text-secondary-950 dark:text-white truncate">
              Mount Bromo <span className="text-primary-500">Trip</span>
            </span>
            <span className={`hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 border ${
              isSuperAdmin
                ? "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30"
                : "bg-primary-500/15 text-primary-700 dark:text-primary-400 border-primary-500/25"
            }`}>
              <ShieldCheck className="w-3 h-3" />
              {isSuperAdmin ? "Super Admin" : "Admin"}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeToggle />

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="p-2 rounded-full border border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#17191C] text-secondary-700 dark:text-secondary-300 hover:border-primary-500 relative transition cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-[calc(100vw-24px)] max-w-sm sm:w-96 bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] rounded-2xl shadow-2xl z-50 overflow-hidden">
                <div className="px-5 py-3.5 bg-secondary-50 dark:bg-[#17191C] border-b border-secondary-200 dark:border-[#32363E] flex justify-between items-center">
                  <span className="text-xs font-extrabold uppercase tracking-wider">
                    Notifications
                  </span>
                  <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400 bg-primary-500/15 px-2.5 py-0.5 rounded-full">
                    {unreadCount} Unread
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-secondary-100 dark:divide-[#32363E]">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleMarkAsRead(n.id, n.link)}
                        className={`p-4 hover:bg-secondary-50 dark:hover:bg-[#17191C]/60 transition cursor-pointer ${
                          n.unread ? "bg-primary-500/5" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-bold text-xs truncate">{n.title}</p>
                          <span className="text-[10px] text-secondary-400">{n.time}</span>
                        </div>
                        <p className="text-[11px] text-secondary-500 dark:text-secondary-400 line-clamp-2 leading-relaxed">
                          {n.description}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-xs text-secondary-400">
                      No notifications at this time
                    </div>
                  )}
                </div>

                <Link
                  href="/admin/notifications"
                  onClick={() => setIsNotifOpen(false)}
                  className="block text-center py-3 text-xs font-bold text-primary-600 dark:text-primary-400 hover:bg-secondary-50 dark:hover:bg-[#17191C] border-t border-secondary-100 dark:border-[#32363E] uppercase tracking-wider"
                >
                  View All Notifications →
                </Link>
              </div>
            )}
          </div>

          <Link
            href="/"
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#17191C] hover:border-primary-500 text-xs font-bold transition"
          >
            <span>Public Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-primary-500" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-600 dark:text-red-400 text-xs font-bold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex grow">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`hidden lg:flex flex-col border-r border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#22252A] justify-between shrink-0 transition-all duration-200 ${
            collapsed ? "w-20 p-3" : "w-64 p-4"
          }`}
        >
          <div className="space-y-5 overflow-y-auto max-h-[calc(100vh-160px)] pr-1">
            {visibleSidebarGroups.map((group) => (
              <div key={group.group}>
                {!collapsed && (
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-secondary-400 px-3 mb-2 block">
                    {group.group}
                  </span>
                )}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      pathname === item.href ||
                      (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                          collapsed ? "justify-center" : ""
                        } ${
                          isActive
                            ? "bg-primary-500 text-white shadow-sm"
                            : "text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-[#17191C]"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!collapsed && <span>{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Profile Footer */}
          <div className="pt-4 border-t border-secondary-200 dark:border-[#32363E]">
            {collapsed ? (
              <div className="w-10 h-10 mx-auto rounded-full bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold text-sm">
                {(currentAdmin?.name || "A")[0]}
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E]">
                <p className="text-xs font-extrabold truncate">
                  {currentAdmin?.name || "Administrator"}
                </p>
                <p className="text-[11px] text-secondary-500 dark:text-secondary-400 truncate mt-0.5">
                  {currentAdmin?.email || "admin@mountbromotrip.com"}
                </p>
                <div className="mt-2 pt-2 border-t border-secondary-200 dark:border-[#32363E] flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-primary-500/15 text-primary-700 dark:text-primary-400 uppercase">
                    Role: {currentAdmin?.role || "ADMIN"}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-[10px] text-red-600 dark:text-red-400 hover:underline font-bold cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 z-50 bg-[#17191C]/75 backdrop-blur-sm lg:hidden flex"
            onClick={() => setIsSidebarOpen(false)}
          >
            <div
              className="w-72 max-w-[85vw] bg-white dark:bg-[#22252A] h-full p-5 flex flex-col justify-between overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-secondary-200 dark:border-[#32363E] mb-4">
                  <span className="font-heading font-extrabold text-base">Admin Console</span>
                  <button type="button" onClick={() => setIsSidebarOpen(false)} className="cursor-pointer">
                    <X className="w-5 h-5 text-secondary-500" />
                  </button>
                </div>

                <div className="space-y-5">
                  {visibleSidebarGroups.map((group) => (
                    <div key={group.group}>
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-secondary-400 px-3 mb-1.5 block">
                        {group.group}
                      </span>
                      <div className="space-y-1">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isActive =
                            pathname === item.href ||
                            (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setIsSidebarOpen(false)}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                isActive
                                  ? "bg-primary-500 text-white"
                                  : "text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-[#17191C]"
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                              <span>{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-secondary-200 dark:border-[#32363E] space-y-2 mt-6">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 font-bold text-xs flex items-center justify-center gap-2 border border-red-500/25 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
                <Link
                  href="/"
                  onClick={() => setIsSidebarOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-secondary-100 dark:bg-[#17191C] font-bold text-xs flex items-center justify-center gap-2 border border-secondary-200 dark:border-[#32363E]"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>View Public Website</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="grow min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
