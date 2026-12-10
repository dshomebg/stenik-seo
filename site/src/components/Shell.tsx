"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Building2,
  ChartColumn,
  FileSearch,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Item = { href: string; label: string; icon: React.ReactNode };
type Group = { key: string; label: string; icon: React.ReactNode; items: Item[] };

export default function Shell({
  user,
  children,
}: {
  user: { name: string; email: string; role: "admin" | "client" };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const groups: Group[] = [
    {
      key: "overview",
      label: "Преглед",
      icon: <LayoutDashboard size={22} />,
      items: [
        { href: "/", label: "Табло", icon: <ChartColumn size={18} /> },
        { href: "/oditi", label: "Одити", icon: <FileSearch size={18} /> },
      ],
    },
  ];
  if (user.role === "admin") {
    groups.push({
      key: "clients",
      label: "Клиенти",
      icon: <Users size={22} />,
      items: [{ href: "/klienti", label: "Клиенти", icon: <Building2 size={18} /> }],
    });
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const activeGroup = groups.find((g) => g.items.some((i) => isActive(i.href)))?.key ?? groups[0].key;

  const [menu, setMenu] = useState(activeGroup);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => setMenu(activeGroup), [activeGroup]);
  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => {
    document.body.classList.toggle("twin-collapsed", collapsed);
  }, [collapsed]);
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") setTheme(saved);
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  async function logout() {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <>
      <button type="button" className="twin-mobile-toggle" aria-label="Отвори менюто" onClick={() => setMobileOpen(true)}>
        <Menu size={20} />
      </button>
      <div className={`twin-backdrop${mobileOpen ? " show" : ""}`} onClick={() => setMobileOpen(false)} />

      <aside
        className={`twin-sidebar${collapsed ? " is-collapsed" : ""}${mobileOpen ? " is-open" : ""}`}
        aria-label="Основна навигация"
      >
        <div className="twin-rail">
          <Link href="/" className="twin-rail__brand fw-bold text-xl" aria-label="Начало">
            S
          </Link>
          <div className="twin-rail__nav">
            {groups.map((g) => (
              <button
                key={g.key}
                type="button"
                className={`rail-icon${menu === g.key ? " active" : ""}`}
                aria-label={g.label}
                onClick={() => {
                  setMenu(g.key);
                  setCollapsed(false);
                }}
              >
                {g.icon}
                <span className="rail-tip">{g.label}</span>
              </button>
            ))}
          </div>
          <div className="twin-rail__bottom">
            <button type="button" className="rail-icon" aria-label="Изход" onClick={logout}>
              <LogOut size={22} />
              <span className="rail-tip">Изход</span>
            </button>
          </div>
        </div>

        <div className="twin-panel">
          <div className="twin-panel__head">
            <Link href="/" className="twin-panel__logo">
              Stenik SEO
            </Link>
          </div>
          <div className="twin-panel__body">
            {groups.map((g) => (
              <ul key={g.key} className={`twin-menu${menu === g.key ? " active" : ""}`}>
                {g.items.map((i) => (
                  <li key={i.href} className={isActive(i.href) ? "active" : ""}>
                    <Link href={i.href}>
                      {i.icon}
                      <span>{i.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
          <div className="twin-panel__foot">
            <span className="twin-version">v0.1</span>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="navbar-header">
          <div className="row align-items-center justify-content-between">
            <div className="col-auto">
              <button
                type="button"
                className="twin-collapse line-height-1"
                aria-label={collapsed ? "Покажи менюто" : "Скрий менюто"}
                onClick={() => setCollapsed((c) => !c)}
              >
                {collapsed ? <PanelLeftOpen size={22} /> : <PanelLeftClose size={22} />}
              </button>
            </div>
            <div className="col-auto d-flex align-items-center gap-3">
              <button
                type="button"
                className="w-44-px h-44-px bg-neutral-200 rounded-circle d-flex justify-content-center align-items-center"
                aria-label="Светла или тъмна тема"
                onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              >
                {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
              </button>
              <div className="text-end d-none d-sm-block">
                <div className="fw-semibold text-sm">{user.name}</div>
                <div className="text-xs text-secondary-light">{user.role === "admin" ? "Stenik" : user.email}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="dashboard-main-body">{children}</div>
      </main>
    </>
  );
}
