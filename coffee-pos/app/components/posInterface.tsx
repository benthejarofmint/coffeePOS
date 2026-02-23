"use client";

import React, { useState } from "react";
import { Coffee, CloudSnow, Flame, Trash2, Send, CheckCircle } from "lucide-react";
import { MenuItem, OrderItem, Category } from "../types";


interface PosViewProps {
  menuItems: MenuItem[]; // New Prop
  cart: OrderItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (tempId: number) => void;
  completeOrder: () => void; // Renamed from clearCart to be more specific
}

export default function PosView({ menuItems, cart, addToCart, removeFromCart, completeOrder }: PosViewProps) {
  const [showSuccess, setShowSuccess] = useState(false);
  const getItemCount = (itemId: string) => cart.filter((order) => order.id === itemId).length;

  const handleSendOrder = () => {
    setShowSuccess(true);
    completeOrder(); // Call the parent function to save stats
    setTimeout(() => setShowSuccess(false), 3000);
  };

  // UPDATED: Now supports Dark Mode Colors
  const getCardStyle = (category: Category) => {
    switch (category) {
      case "hot": 
        return "bg-orange-50 border-orange-200 text-orange-900 hover:bg-orange-100 dark:bg-orange-950/30 dark:border-orange-900 dark:text-orange-100 dark:hover:bg-orange-900/50";
      case "cold": 
        return "bg-blue-50 border-blue-200 text-blue-900 hover:bg-blue-100 dark:bg-blue-950/30 dark:border-blue-900 dark:text-blue-100 dark:hover:bg-blue-900/50";
      case "snack": 
        return "bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100 dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-100 dark:hover:bg-amber-900/50";
      default: 
        return "bg-gray-50 border-gray-200 dark:bg-slate-800 dark:border-slate-700";
    }
  };

  const getIcon = (category: Category) => {
    if (category === "hot") return <Flame size={20} className="mb-2 opacity-50" />;
    if (category === "cold") return <CloudSnow size={20} className="mb-2 opacity-50" />;
    return <Coffee size={20} className="mb-2 opacity-50" />;
  };

  return (
    <>
      {/* SUCCESS TOAST */}
      <div 
        className={`fixed top-0 left-0 w-full flex justify-center pt-8 pointer-events-none transition-transform duration-500 ease-in-out z-50 ${
          showSuccess ? "translate-y-0" : "-translate-y-32"
        }`}
      >
        <div className="bg-emerald-500 text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-3 font-bold text-lg border border-emerald-400">
          <CheckCircle size={28} />
          <span>Order Sent Successfully!</span>
        </div>
      </div>

      {/* LEFT: MENU GRID */}
      {/* Added dark:bg-slate-950 and dark:text-white */}
      <div className="flex-1 p-6 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white">The Zone Varsity Coffee Team</h1>
          <p className="text-slate-500 dark:text-slate-400">Select items to add to queue</p>
        </header>

        <div className="grid grid-cols-3 gap-4 pb-20">
          {menuItems.map((item) => {
            const count = getItemCount(item.id);
            return (
              <button
                key={item.id}
                onClick={() => addToCart(item)}
                className={`
                  ${getCardStyle(item.category)}
                  relative flex flex-col items-center justify-center 
                  h-40 w-full rounded-2xl border-2 shadow-sm
                  transition-all duration-100 
                  active:scale-95 active:shadow-inner
                `}
              >
                {count > 0 && (
                  <div className="absolute -top-3 -right-3 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-md border-2 border-white dark:border-slate-900 animate-in zoom-in">
                    {count}
                  </div>
                )}
                {getIcon(item.category)}
                <span className="text-2xl font-bold text-center leading-tight px-2">
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT: CART SIDEBAR */}
      {/* Added dark mode classes for Sidebar */}
      <div className="w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-xl z-10 transition-colors duration-300">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Current Queue</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{cart.length} items</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-400 italic">
              No items selected
            </div>
          ) : (
            cart.map((item, index) => (
              <div
                key={item.tempId}
                // Updated cart item styling for dark mode
                className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm animate-in fade-in slide-in-from-right-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 font-bold text-sm">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-100">{item.name}</p>
                    <p className="text-xs text-slate-400 uppercase">{item.category}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeFromCart(item.tempId)}
                  className="p-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={handleSendOrder}
            disabled={cart.length === 0}
            className="w-full bg-slate-900 dark:bg-blue-600 text-white h-16 rounded-xl text-xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
          >
            <span>Send Order</span>
            <Send size={24} />
          </button>
        </div>
      </div>
    </>
  );
}