import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Order } from './types';
import { initialOrders } from './mockData';

type ViewState = 'dashboard' | 'orders' | 'new-order' | 'invoice' | 'spk';

interface AppContextType {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (order: Order) => void;
  deleteOrder: (id: string) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
  navigateToView: (view: ViewState, orderId?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const addOrder = (order: Order) => {
    console.log('addOrder called with:', order);
    setOrders((prev) => {
      const updated = [order, ...prev];
      console.log('Orders updated, new count:', updated.length);
      return updated;
    });
    console.log('Navigating to orders view');
    navigateToView('orders');
  };

  const updateOrder = (updatedOrder: Order) => {
    setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
    navigateToView('orders');
  };

  const deleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const updateOrderStatus = (id: string, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
  };

  const navigateToView = (view: ViewState, orderId?: string) => {
    // Only update selectedOrderId if orderId is explicitly provided
    if (orderId !== undefined) {
      setSelectedOrderId(orderId);
    }
    setCurrentView(view);
  };

  return (
    <AppContext.Provider
      value={{
        orders,
        addOrder,
        updateOrder,
        deleteOrder,
        updateOrderStatus,
        currentView,
        setCurrentView,
        selectedOrderId,
        setSelectedOrderId,
        navigateToView,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
