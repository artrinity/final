import React from 'react';
import { Home, ShoppingBag, PlusCircle, FileText, ClipboardList } from 'lucide-react';
import { useAppContext } from '../AppContext';
import { classNames } from '../utils';

export default function Sidebar() {
  const { currentView, navigateToView } = useAppContext();

  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Dashboard' },
    { id: 'orders', icon: ShoppingBag, label: 'Order Manajemen' },
    { id: 'spk', icon: ClipboardList, label: 'SPK & Produksi' },
    { id: 'new-order', icon: PlusCircle, label: 'Order Baru' },
  ] as const;

  return (
    <aside className="w-64 bg-slate-900 flex flex-col border-r border-slate-800 shrink-0 hidden md:flex h-full">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-white">A</div>
          <h1 className="text-white font-bold text-lg tracking-tight">Artrinity Design</h1>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateToView(item.id)}
                className={classNames(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left',
                  isActive 
                    ? 'bg-emerald-600/10 text-emerald-400' 
                    : 'text-slate-400 hover:bg-slate-800'
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
      
      <div className="mt-auto p-6">
        <div className="bg-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">User Active</p>
          <p className="text-white font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
            Admin Produksi
          </p>
        </div>
      </div>
    </aside>
  );
}
