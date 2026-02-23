"use client";

import React, { useState , useEffect} from "react";
import Sidebar from "./components/sidebar";
import PosView from "./components/posInterface";
import BaristaView from "./components/baristaView";
import AdminView from "./components/adminView";
import { MenuItem, OrderItem, ViewMode, SavedSession } from "./types";

// INITIAL DATA (Moved from PosView to here)
const DEFAULT_MENU: MenuItem[] = [
  { id: "1", name: "Hot Black", category: "hot" },
  { id: "2", name: "Hot White", category: "hot" },
  { id: "3", name: "Hot Chocolate", category: "hot" },
  { id: "4", name: "Cold White", category: "cold" },
  { id: "5", name: "Cold Chocolate", category: "cold" },
  { id: "6", name: "Passionfruit Espresso Fizz", category: "cold" },
  { id: "7", name: "Passionfruit Soda", category: "cold" },
];

export default function CoffeeApp() {
  const [isLoaded, setIsLoaded] = useState(false); // Prevents hydration errors
  const [activeView, setActiveView] = useState<ViewMode>("pos");
  
  // --- STATE ---
  const [menuItems, setMenuItems] = useState<MenuItem[]>(DEFAULT_MENU);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [completedOrders, setCompletedOrders] = useState<OrderItem[]>([]);
  const [cartNumber, setCartNumber] = useState(1);
  const [pastSessions, setPastSessions] = useState<SavedSession[]>([]); // NEW: History

  // --- 1. LOAD DATA ON STARTUP ---
  useEffect(() => {
    const savedData = localStorage.getItem("coffee-pos-data");
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setMenuItems(parsed.menuItems || DEFAULT_MENU);
        setCompletedOrders(parsed.completedOrders || []);
        setPastSessions(parsed.pastSessions || []);
        setCartNumber(parsed.cartNumber || 1);
        // We generally don't restore the active cart to avoid confusion, but you could.
      } catch (e) {
        console.error("Failed to load save data", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // --- 2. AUTO-SAVE WHEN DATA CHANGES ---
  useEffect(() => {
    if (isLoaded) {
      const dataToSave = {
        menuItems,
        completedOrders,
        pastSessions,
        cartNumber
      };
      localStorage.setItem("coffee-pos-data", JSON.stringify(dataToSave));
    }
  }, [menuItems, completedOrders, pastSessions, cartNumber, isLoaded]);


  // --- ACTIONS ---
  const addToCart = (item: MenuItem) => {
    const newItem = { ...item, tempId: Date.now() + Math.random() }; 
    setCart((prev) => [...prev, newItem]);
  };

  const removeFromCart = (tempId: number) => {
    setCart((prev) => prev.filter((item) => item.tempId !== tempId));
  };

  const completeOrder = () => {
    const currentBatchId = `Cart #${cartNumber}`;
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const batchedItems = cart.map(item => ({
      ...item,
      batchId: currentBatchId,
      timestamp: currentTime
    }));

    setCompletedOrders((prev) => [...batchedItems, ...prev]);
    setCart([]);
    setCartNumber(prev => prev + 1);
  };

  // NEW: Archive the session instead of deleting it
  const handleEndSession = () => {
    if (completedOrders.length === 0) return;

    const sessionName = window.prompt("Name this session (e.g. 'Morning Shift'):", `Session ${new Date().toLocaleDateString()}`);
    if (!sessionName) return;

    const newSession: SavedSession = {
      id: Date.now().toString(),
      name: sessionName,
      date: new Date().toLocaleString(),
      orders: completedOrders,
      totalSales: completedOrders.length
    };

    setPastSessions(prev => [newSession, ...prev]); // Add to history
    setCompletedOrders([]); // Clear current board
    setCartNumber(1); // Reset counter
    alert("Session saved to History!");
  };

  // Prevent rendering until data loads (Fixes "Hydration" errors)
  if (!isLoaded) return <div className="flex h-screen items-center justify-center">Loading Coffee OS...</div>;

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans text-slate-900 dark:text-slate-100">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />

      <main className="flex-1 flex overflow-hidden">
        {activeView === "pos" && (
          <PosView 
            menuItems={menuItems}
            cart={cart}
            addToCart={addToCart}
            removeFromCart={removeFromCart}
            completeOrder={completeOrder}
          />
        )}

        {activeView === "barista" && <BaristaView />}

        {activeView === "admin" && (
          <AdminView 
            menuItems={menuItems}
            onUpdateMenu={setMenuItems}
            completedOrders={completedOrders}
            onClearSession={handleEndSession} // Now calls the Archive function
          />
        )}
      </main>
    </div>
  );
}