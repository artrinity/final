import React from 'react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppContext } from '../AppContext';
import { formatRupiah } from '../utils';

const chartData = [
  { name: 'Jan', omset: 12000000, profit: 4000000 },
  { name: 'Feb', omset: 19000000, profit: 7000000 },
  { name: 'Mar', omset: 15000000, profit: 5500000 },
  { name: 'Apr', omset: 28000000, profit: 11000000 },
  { name: 'May', omset: 42000000, profit: 16000000 },
  { name: 'Jun', omset: 38000000, profit: 14000000 },
  { name: 'Jul', omset: 85000000, profit: 33000000 },
];

export default function DashboardView() {
  const { orders, navigateToView } = useAppContext();

  const totalOrders = orders.length;
  const omset = orders.reduce((sum, order) => sum + (order.qty * order.price), 0);
  const totalHpp = orders.reduce((sum, order) => {
    try {
      // Check if hpp has new structure (dengan object) atau old (dengan number)
      if (typeof order.hpp.kain === 'object' && order.hpp.kain !== null) {
        const kain = (order.hpp.kain as any);
        const sublim = (order.hpp.sublim as any);
        const jahit = (order.hpp.jahit as any);
        const kainHpp = (kain?.meter ?? 0) * (kain?.hargaPerMeter ?? 0);
        const sublimHpp = (sublim?.meter ?? 0) * (sublim?.hargaPerMeter ?? 0);
        const jahitHpp = (jahit?.hargaPerPcs ?? 0) * order.qty;
        return sum + kainHpp + sublimHpp + jahitHpp;
      } else {
        // Fallback untuk old structure - jangan tambahkan apapun
        return sum;
      }
    } catch (e) {
      console.error('Error calculating HPP for order:', order, e);
      return sum;
    }
  }, 0);
  const profit = omset - totalHpp;
  const activeSPKs = orders.filter(o => o.status !== 'Selesai' && o.status !== 'Order Masuk').length;

  return (
    <div className="flex-1 flex flex-col gap-6">
      
      {/* Statistics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-tight">Total Order</p>
          <div className="flex items-end justify-between mt-2">
            <span className="text-2xl font-bold">{totalOrders}</span>
            <span className="text-emerald-500 text-xs font-medium bg-emerald-50 px-2 py-0.5 rounded">+12% vs bln lalu</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-tight">Total Omset</p>
          <div className="flex items-end justify-between mt-2">
            <span className="text-2xl font-bold">{formatRupiah(omset)}</span>
            <span className="text-slate-400 text-xs">Aman</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-tight">Estimasi Profit</p>
          <div className="flex items-end justify-between mt-2">
            <span className="text-2xl font-bold text-emerald-600">{formatRupiah(profit)}</span>
            <span className="text-slate-400 text-xs">HPP: {formatRupiah(totalHpp)}</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm bg-indigo-50/50">
          <p className="text-xs font-bold text-indigo-600 uppercase tracking-tight">SPK Aktif</p>
          <div className="flex items-end justify-between mt-2">
            <span className="text-2xl font-bold text-indigo-700">{activeSPKs}</span>
            <span className="text-indigo-600/60 text-xs">Proses Produksi</span>
          </div>
        </div>
      </div>

      {/* Dashboard Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        
        {/* Production Table */}
        <div className="lg:col-span-2 flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Status Produksi Berjalan</h3>
            <button onClick={() => navigateToView('orders')} className="text-sm text-emerald-600 font-medium hover:underline">Lihat Semua SPK</button>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/80 sticky top-0 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Order ID</th>
                  <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Customer / Komunitas</th>
                  <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Qty</th>
                  <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Progress</th>
                  <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {orders.slice(0, 5).map((order, idx) => (
                  <tr key={order.id} className={idx % 2 === 0 ? '' : 'bg-slate-50/20'}>
                    <td className="px-5 py-4 font-mono text-indigo-600 cursor-pointer" onClick={() => navigateToView('spk', order.id)}>{order.noOrder}</td>
                    <td className="px-5 py-4">
                      <div className="font-semibold">{order.instansi}</div>
                      <div className="text-xs text-slate-400">{order.productType}</div>
                    </td>
                    <td className="px-5 py-4">{order.qty} pcs</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1.5 w-32">
                        <div className="flex items-center justify-between text-[10px] font-bold">
                          <span className={order.status === 'Selesai' ? 'text-emerald-600' : 'text-indigo-600'}>{order.status.toUpperCase()}</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${order.status === 'Selesai' ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: order.status === 'Selesai' ? '100%' : '50%' }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-medium text-slate-700">{order.deadline}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Flow/Quick View */}
        <div className="flex flex-col gap-6">
          {/* Automation Card */}
          <div className="bg-slate-900 rounded-xl p-5 text-white shadow-lg relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <h4 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
              Smart Flow Enabled
            </h4>
            <p className="text-xs leading-relaxed text-slate-300 relative z-10">Sekali input order, sistem otomatis generate Invoice & SPK Jahit. Menghemat <span className="text-white font-bold">40% waktu administrasi</span>.</p>
            <div className="mt-4 pt-4 border-t border-slate-800 relative z-10">
              <div className="flex gap-2">
                <button onClick={() => navigateToView('new-order')} className="flex-1 py-2 bg-slate-800 text-[11px] font-bold rounded-lg hover:bg-slate-700 cursor-pointer">INV-GEN</button>
                <button onClick={() => navigateToView('spk')} className="flex-1 py-2 bg-slate-800 text-[11px] font-bold rounded-lg hover:bg-slate-700 cursor-pointer">SPK-AUTO</button>
              </div>
            </div>
          </div>

          {/* Chart Widget */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm min-h-[250px] flex flex-col">
            <h3 className="font-bold text-slate-800 mb-4 text-sm">Omset Bulanan</h3>
            <div className="flex-1 -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorInd" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} dy={10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)' }}
                    formatter={(value: number) => formatRupiah(value)}
                  />
                  <Area type="monotone" dataKey="omset" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorInd)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
