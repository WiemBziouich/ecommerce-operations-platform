"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ChevronDown,
  Menu,
  PackageCheck,
  ShoppingBag,
  ShoppingCart,
  UsersRound,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";

const navigation = [
  { href: "/", label: "Overview", icon: BarChart3 },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/customers", label: "Customers", icon: UsersRound },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen md:flex">
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[252px] flex-col border-r border-slate-200 bg-white transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-slate-100 px-5">
          <Link
            href="/orders"
            className="flex items-center gap-2.5 rounded-lg"
            onClick={() => setSidebarOpen(false)}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-200">
              <ShoppingBag size={18} strokeWidth={2.2} />
            </span>
            <span className="text-[17px] font-bold tracking-tight text-slate-900">
              Orbit
            </span>
            <span className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Demo
            </span>
          </Link>
          <button
            aria-label="Close navigation"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4 pb-5 pt-5">
          <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
            Workspace
          </p>
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 hover:border-slate-300 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-xs font-bold text-amber-800">
                NH
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-[13px] font-semibold text-slate-800">
                  Noura Home
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  Business workspace
                </span>
              </span>
              <ChevronDown
                size={15}
                className="text-slate-400 transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10">
              <div className="flex items-center gap-2.5 rounded-lg bg-blue-50/70 px-2.5 py-2 text-xs font-semibold text-slate-800">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-50 text-[10px] font-bold text-amber-800">NH</span>
                Noura Home
                <span className="ml-auto text-[10px] text-blue-600">Active</span>
              </div>
              <p className="px-2.5 pb-1 pt-2 text-[10px] text-slate-400">
                Workspace switching is not enabled in this demo.
              </p>
            </div>
          </details>
        </div>

        <nav aria-label="Main navigation" className="flex-1 px-3">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
            Workspace
          </p>
          <div className="space-y-1">
            {navigation.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/"
                  ? pathname === "/"
                  : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    size={17}
                    strokeWidth={active ? 2.2 : 1.8}
                    className={
                      active
                        ? "text-blue-600"
                        : "text-slate-400 group-hover:text-slate-600"
                    }
                  />
                  {label}
                  {label === "Orders" && (
                    <span
                      className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        active
                          ? "bg-white text-blue-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      12
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="px-4 pb-3">
          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3">
            <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold text-blue-900">
              <PackageCheck size={14} className="text-blue-600" />
              Operations workspace
            </div>
            <p className="text-[11px] leading-relaxed text-blue-800/75">
              Your orders, customers and deliveries in one place.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 p-3">
          <div className="flex w-full items-center gap-3 rounded-xl p-2 text-left">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-[11px] font-bold text-slate-700">
              AM
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-slate-800">
                Amira Mansour
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-500">
                Workspace owner
              </span>
            </span>
            <span className="rounded-md bg-slate-100 px-1.5 py-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">Demo</span>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-20 flex h-14 items-center border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:hidden">
          <button
            aria-label="Open navigation"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={19} />
          </button>
          <span className="ml-3 text-sm font-bold text-slate-900">Orbit</span>
          <span className="ml-auto truncate pl-3 text-xs text-slate-500">
            Noura Home
          </span>
        </div>
        <main className="mx-auto w-full max-w-[1512px] px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
