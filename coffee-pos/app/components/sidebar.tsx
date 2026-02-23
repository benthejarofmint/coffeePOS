"use client";

import React, { useEffect, useState } from "react";
import { LayoutGrid, MonitorPlay, Settings, Moon, Sun } from "lucide-react";
import { ViewMode } from "../types";
import { useTheme } from "next-themes";

interface SidebarProps {
  activeView: ViewMode;
  setActiveView: (view: ViewMode) => void;
}

export default function Sidebar({ activeView, setActiveView }: SidebarProps) {
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className="w-24 bg-slate-900 dark:bg-slate-950 flex flex-col items-center py-8 gap-8 shrink-0 z-40 h-full border-r border-slate-800">
      {/* Brand Icon */}
      <div className="mb-4">
        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white font-bold text-xl">
          ☕️
        </div>
      </div>

      <NavButton 
        active={activeView === "pos"} 
        onClick={() => setActiveView("pos")} 
        icon={<LayoutGrid size={24} />} 
        label="Order" 
      />
      <NavButton 
        active={activeView === "barista"} 
        onClick={() => setActiveView("barista")} 
        icon={<MonitorPlay size={24} />} 
        label="Barista" 
      />
      <NavButton 
        active={activeView === "admin"} 
        onClick={() => setActiveView("admin")} 
        icon={<Settings size={24} />} 
        label="Admin" 
      />

      {/* DARK MODE TOGGLE (Pushed to bottom) */}
      <div className="mt-auto">
        {mounted && (
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-3 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
          >
            {theme === "dark" ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        )}
      </div>
    </nav>
  );
}

// Subcomponent remains the same
function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all w-16 ${
        active 
          ? "bg-white/20 text-white shadow-lg scale-105" 
          : "text-slate-400 hover:text-white hover:bg-white/10"
      }`}
    >
      {icon}
      <span className="text-[10px] font-medium tracking-wide uppercase">{label}</span>
    </button>
  );
}