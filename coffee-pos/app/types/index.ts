
export type Category = "hot" | "cold" | "snack";
export type ViewMode = "pos" | "barista" | "admin";

export interface MenuItem {
  id: string;
  name: string;
  category: Category;
}

export interface OrderItem extends MenuItem {
  tempId: number;
  batchId?: string;    // NEW: To track which "Cart" it belonged to
  timestamp?: string;  // NEW: To show time of order
}

export interface SavedSession {
  id: string;
  name: string;
  date: string;
  orders: OrderItem[];
  totalSales: number;
}