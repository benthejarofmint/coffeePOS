"use client";

import React from "react";
import { MonitorPlay } from "lucide-react";

export default function BaristaView() {
  return (
    <div className="flex-1 flex items-center justify-center bg-slate-100">
      <div className="text-center">
        <MonitorPlay size={48} className="mx-auto text-slate-400 mb-4" />
        <h2 className="text-2xl font-bold text-slate-600">Barista KDS Screen</h2>
        <p className="text-slate-400">Orders will appear here in real-time via Supabase.</p>
      </div>
    </div>
  );
}