/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useAppContext } from './AppContext';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import OrderListView from './components/OrderListView';
import NewOrderView from './components/NewOrderView';
import InvoiceView from './components/InvoiceView';
import SPKView from './components/SPKView';
import ErrorBoundary from './components/ErrorBoundary';

function MainContent() {
  const { currentView, navigateToView } = useAppContext();

  React.useEffect(() => {
    console.log('MainContent rendered with view:', currentView);
  }, [currentView]);

  return (
    <main className="flex-1 flex flex-col w-full overflow-hidden">
      {/* Global Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <h2 className="font-semibold text-slate-800">
            {currentView === 'dashboard' && 'Dashboard Overview'}
            {currentView === 'orders' && 'Order Manajemen'}
            {currentView === 'new-order' && 'Buat Order Baru'}
            {currentView === 'invoice' && 'Cetak Invoice'}
            {currentView === 'spk' && 'SPK & Produksi'}
          </h2>
          <span className="text-slate-300">|</span>
          <span className="text-sm text-slate-500">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
        <div className="flex gap-3">
          <button onClick={() => navigateToView('new-order')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium text-sm hover:bg-emerald-700 shadow-sm transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
            Input Order Baru
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
        {currentView === 'dashboard' && <DashboardView />}
        {currentView === 'orders' && <OrderListView />}
        {currentView === 'new-order' && <NewOrderView />}
        {currentView === 'invoice' && <InvoiceView />}
        {currentView === 'spk' && <SPKView />}
        {!['dashboard', 'orders', 'new-order', 'invoice', 'spk'].includes(currentView) && (
          <div className="text-center text-slate-500 mt-10">View tidak ditemukan: {currentView}</div>
        )}
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ErrorBoundary>
        <div className="h-screen w-full bg-slate-50 font-sans overflow-hidden text-slate-900 flex flex-col md:flex-row">
          <Sidebar />
          <MainContent />
        </div>
      </ErrorBoundary>
    </AppProvider>
  );
}


