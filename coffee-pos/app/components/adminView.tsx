"use client";

import React, { useState } from "react";
import { MenuItem, OrderItem, Category } from "../types";
import { 
  Plus, 
  Trash2, 
  BarChart3, 
  List, 
  RefreshCcw, 
  GripVertical,
  Download
} from "lucide-react";

// DND-KIT IMPORTS
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// PDF IMPORTS
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface AdminViewProps {
  menuItems: MenuItem[];
  onUpdateMenu: (items: MenuItem[]) => void;
  completedOrders: OrderItem[];
  onClearSession: () => void;
}

export default function AdminView({ menuItems, onUpdateMenu, completedOrders, onClearSession }: AdminViewProps) {
  // Default to Summary view as requested
  const [activeTab, setActiveTab] = useState<"menu" | "summary">("summary");

  return (
    <div className="flex flex-col h-full w-full bg-slate-100 dark:bg-slate-900 overflow-hidden">
      
      {/* HEADER TABS */}
      <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 p-4 flex gap-4 shadow-sm z-10">
        <button
          onClick={() => setActiveTab("summary")}
          className={`px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
            activeTab === "summary" 
              ? "bg-slate-900 dark:bg-blue-600 text-white" 
              : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <BarChart3 size={20} />
          Session Summary
        </button>
        <button
          onClick={() => setActiveTab("menu")}
          className={`px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
            activeTab === "menu" 
              ? "bg-slate-900 dark:bg-blue-600 text-white" 
              : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <List size={20} />
          Menu Manager
        </button>
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 overflow-auto p-8">
        {activeTab === "menu" ? (
          <MenuManager menuItems={menuItems} onUpdateMenu={onUpdateMenu} />
        ) : (
          <SessionSummary 
            completedOrders={completedOrders} 
            menuItems={menuItems} // NEW: Passing menu to summary for PDF
            onClearSession={onClearSession} 
          />
        )}
      </div>
    </div>
  );
}

// --- SUBCOMPONENT: DRAGGABLE SORTABLE ITEM (Unchanged) ---
function SortableItem({ item, onDelete }: { item: MenuItem, onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : "auto",
    position: "relative" as "relative",
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`
        flex items-center justify-between p-4 bg-white dark:bg-slate-800 
        rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm 
        ${isDragging ? "opacity-50 shadow-xl scale-105 border-blue-400 dark:border-blue-500" : ""}
      `}
    >
      <div className="flex items-center gap-4">
        <button 
          {...attributes} 
          {...listeners} 
          className="p-2 text-slate-400 cursor-grab active:cursor-grabbing hover:bg-slate-100 dark:hover:bg-slate-700 rounded touch-none"
        >
          <GripVertical size={20} />
        </button>
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase w-16 text-center ${
          item.category === 'hot' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' :
          item.category === 'cold' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 
          'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
        }`}>
          {item.category}
        </span>
        <span className="font-bold text-lg dark:text-white">{item.name}</span>
      </div>
      <button 
        onClick={() => onDelete(item.id)}
        className="text-red-400 hover:text-red-600 p-3 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors border border-transparent hover:border-red-100 dark:hover:border-red-900/30"
      >
        <Trash2 size={20} />
      </button>
    </div>
  );
}

// --- SUBCOMPONENT: MENU MANAGER (Unchanged) ---
function MenuManager({ menuItems, onUpdateMenu }: { menuItems: MenuItem[], onUpdateMenu: (i: MenuItem[]) => void }) {
  const [newItemName, setNewItemName] = useState("");
  const [newItemCat, setNewItemCat] = useState<Category>("hot");
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleAddItem = () => {
    if (!newItemName) return;
    const newItem: MenuItem = {
      id: Date.now().toString(),
      name: newItemName,
      category: newItemCat
    };
    onUpdateMenu([...menuItems, newItem]);
    setNewItemName("");
  };

  const handleDelete = (id: string) => {
    onUpdateMenu(menuItems.filter(item => item.id !== id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = menuItems.findIndex((item) => item.id === active.id);
      const newIndex = menuItems.findIndex((item) => item.id === over?.id);
      onUpdateMenu(arrayMove(menuItems, oldIndex, newIndex));
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-bold mb-4 dark:text-white">Add New Item</h3>
        <div className="flex gap-4">
          <input 
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="Item Name (e.g. Mocha)"
            className="flex-1 px-4 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
          <select 
            value={newItemCat}
            onChange={(e) => setNewItemCat(e.target.value as Category)}
            className="px-4 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            <option value="hot">Hot Drink</option>
            <option value="cold">Cold Drink</option>
            <option value="snack">Snack</option>
          </select>
          <button onClick={handleAddItem} className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 rounded-lg font-bold flex items-center gap-2 transition-colors">
            <Plus size={20} /> Add
          </button>
        </div>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={menuItems.map(i => i.id)} strategy={verticalListSortingStrategy}>
          <div className="grid grid-cols-1 gap-3">
            {menuItems.map((item) => (
              <SortableItem key={item.id} item={item} onDelete={handleDelete} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

// --- SUBCOMPONENT: SESSION SUMMARY (With PDF Export) ---
interface SessionSummaryProps {
  completedOrders: OrderItem[];
  menuItems: MenuItem[]; // NEW PROP
  onClearSession: () => void;
}

function SessionSummary({ completedOrders, menuItems, onClearSession }: SessionSummaryProps) {
  
  // 1. DATA PREPARATION
  const totalDrinks = completedOrders.length;
  const hotCount = completedOrders.filter(i => i.category === 'hot').length;
  const coldCount = completedOrders.filter(i => i.category === 'cold').length;
  const snackCount = completedOrders.filter(i => i.category === 'snack').length;

  // Group by Cart for Logs
  const groupedOrders = completedOrders.reduce((acc, item) => {
    const batch = item.batchId || "Unknown";
    if (!acc[batch]) { acc[batch] = { timestamp: item.timestamp, items: [] }; }
    acc[batch].items.push(item);
    return acc;
  }, {} as Record<string, { timestamp?: string, items: OrderItem[] }>);
  const orderLog = Object.entries(groupedOrders);

  // Leaderboard Logic
  const leaderboard = completedOrders.reduce((acc, item) => {
    acc[item.name] = (acc[item.name] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const sortedLeaderboard = Object.entries(leaderboard).sort(([, a], [, b]) => b - a);


  // 2. PDF GENERATION LOGIC
  const handleExportPDF = () => {
    // A. Prompt for Filename
    const filename = window.prompt("Enter filename for PDF report:", "Coffee_Session_Report");
    if (!filename) return; // User cancelled

    // B. Initialize PDF
    const doc = new jsPDF();
    const dateStr = new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString();

    // C. Header Section
    doc.setFontSize(22);
    doc.text("Coffee Session Report", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated on: ${dateStr}`, 14, 26);
    doc.text("--------------------------------------------------------------------------------", 14, 30);

    // D. Section 1: Key Stats
    doc.setFontSize(14);
    doc.text("1. Session Overview", 14, 40);
    
    // Create a mini table for stats
    autoTable(doc, {
      startY: 45,
      head: [['Total Orders', 'Hot Drinks', 'Cold Drinks', 'Snacks']],
      body: [[totalDrinks, hotCount, coldCount, snackCount]],
      theme: 'grid',
      headStyles: { fillColor: [40, 40, 40] } // Dark Grey
    });

    // E. Section 2: Active Menu
    const finalYAfterStats = (doc as any).lastAutoTable.finalY || 60;
    doc.text("2. Active Menu", 14, finalYAfterStats + 10);

    const menuData = menuItems.map(item => [item.name, item.category.toUpperCase()]);
    autoTable(doc, {
      startY: finalYAfterStats + 15,
      head: [['Item Name', 'Category']],
      body: menuData,
      theme: 'striped',
      headStyles: { fillColor: [220, 38, 38] }, // Red for Menu
      styles: { fontSize: 9 }
    });

    // F. Section 3: Sales Breakdown (Leaderboard)
    const finalYAfterMenu = (doc as any).lastAutoTable.finalY;
    doc.text("3. Sales Breakdown", 14, finalYAfterMenu + 10);

    const salesData = sortedLeaderboard.map(([name, count]) => [
      name, 
      count, 
      `${((count / totalDrinks) * 100).toFixed(1)}%`
    ]);

    autoTable(doc, {
      startY: finalYAfterMenu + 15,
      head: [['Drink Name', 'Qty Sold', '% of Total']],
      body: salesData,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] } // Blue for Sales
    });

    // G. Section 4: Compressed Order Log
    // Need to handle page breaks, autoTable does this automatically
    const finalYAfterSales = (doc as any).lastAutoTable.finalY;
    doc.text("4. Compressed Order Log", 14, finalYAfterSales + 10);

    // Format logs for table: [Time, Batch ID, Details]
    const logRows = orderLog.map(([batchId, data]) => {
      // Compress items (e.g., "Latte x2, Mocha x1")
      const itemCounts = data.items.reduce((acc, item) => {
        acc[item.name] = (acc[item.name] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const detailsStr = Object.entries(itemCounts)
        .map(([name, count]) => `${name} (${count})`)
        .join(", ");

      return [data.timestamp || "-", batchId, detailsStr];
    });

    autoTable(doc, {
      startY: finalYAfterSales + 15,
      head: [['Time', 'Cart ID', 'Items Ordered']],
      body: logRows,
      theme: 'grid',
      headStyles: { fillColor: [75, 85, 99] }, // Grey
      columnStyles: {
        0: { cellWidth: 25 }, // Time
        1: { cellWidth: 25 }, // Cart ID
        2: { cellWidth: 'auto' } // Items
      }
    });

    // H. Save
    doc.save(`${filename}.pdf`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      {/* HEADER WITH ACTIONS */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold dark:text-white">Current Session Stats</h2>
        
        <div className="flex gap-3">
          {/* PDF EXPORT BUTTON */}
          <button 
            onClick={handleExportPDF}
            className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold shadow-sm transition-all"
          >
            <Download size={16} /> Save PDF
          </button>

          {/* RESET BUTTON */}
          <button 
            onClick={onClearSession}
            className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold border border-red-200 dark:border-red-900/30 transition-colors"
          >
            <RefreshCcw size={16} /> Reset Session
          </button>
        </div>
      </div>

      {/* TOP ROW: STATS & LEADERBOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN: OVERVIEW */}
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400 text-xs uppercase font-bold">Total</p>
              <p className="text-4xl font-black text-slate-900 dark:text-white mt-1">{totalDrinks}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400 text-xs uppercase font-bold">Hot</p>
              <p className="text-4xl font-black text-orange-500 mt-1">{hotCount}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400 text-xs uppercase font-bold">Cold</p>
              <p className="text-4xl font-black text-blue-500 mt-1">{coldCount}</p>
            </div>
          </div>

          {/* LEADERBOARD CARD (FIXED SCROLL) */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 h-[calc(100vh-380px)] flex flex-col overflow-hidden">
            <h3 className="text-lg font-bold mb-4 dark:text-white shrink-0 z-10 bg-white dark:bg-slate-800">
              Top Sellers
            </h3>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              {sortedLeaderboard.map(([name, count], index) => (
                <div key={name} className="flex items-center gap-3 text-sm">
                  <span className="w-5 text-slate-400 font-bold">#{index + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="font-medium dark:text-slate-200">{name}</span>
                      <span className="text-slate-500">{count}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-slate-900 dark:bg-blue-500 rounded-full"
                        style={{ width: `${(count / totalDrinks) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: RECENT ORDER LOG (FIXED SCROLL) */}
        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 h-[calc(100vh-250px)] flex flex-col">
          <h3 className="text-lg font-bold mb-4 dark:text-white flex items-center gap-2">
            <List size={20} /> Order Log
          </h3>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {orderLog.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <p>No orders recorded yet.</p>
              </div>
            ) : (
              orderLog.map(([batchId, data]) => (
                <div key={batchId} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 animate-in fade-in slide-in-from-top-2">
                  <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100 dark:border-slate-700">
                    <span className="font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-sm">
                      {batchId}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{data.timestamp}</span>
                  </div>
                  
                  <div className="space-y-1">
                    {Object.entries(
                      data.items.reduce((acc, item) => {
                        acc[item.name] = (acc[item.name] || 0) + 1;
                        return acc;
                      }, {} as Record<string, number>)
                    ).map(([name, count]) => (
                      <div key={name} className="flex justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-300">{name}</span>
                        <span className="font-bold text-slate-900 dark:text-white">x{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}