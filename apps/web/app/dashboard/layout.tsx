"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Server,
  GitBranch,
  FileText,
  Settings,
  CreditCard,
  Menu,
  LogOut,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

const navItems = [
  { label: "Servers", href: "/dashboard/servers", icon: Server },
  { label: "Endpoints", href: "/dashboard/endpoints", icon: GitBranch },
  { label: "Logs", href: "/dashboard/logs", icon: FileText },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
];

function NavItem({ item, active }: { item: typeof navItems[0]; active: boolean }) {
  return (
    <Link
      href={item.href}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative ${
        active
          ? "bg-indigo-500/10 text-indigo-400 border-l-2 border-indigo-500"
          : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
      }`}
    >
      <item.icon className="h-4 w-4 flex-shrink-0" />
      {item.label}
    </Link>
  );
}

function SidebarContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5">
        <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">MockKit</span>
      </div>

      <Separator className="bg-slate-800 mb-4" />

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <div key={item.href} onClick={onNavigate}>
            <NavItem item={item} active={pathname.startsWith(item.href)} />
          </div>
        ))}
      </nav>

      <Separator className="bg-slate-800 mt-4" />

      {/* User */}
      <div className="px-4 py-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold">
            U
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-300 text-sm font-medium truncate">user@example.com</p>
            <p className="text-slate-500 text-xs">Pro Plan</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-slate-400 hover:text-slate-200 hover:bg-slate-800 gap-2"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex-col">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden fixed top-4 left-4 z-50 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 bg-slate-900 border-slate-800 p-0">
          <SidebarContent pathname={pathname} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}
