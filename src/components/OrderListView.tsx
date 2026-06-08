import React, { useState } from 'react';
import { useAppContext } from '../AppContext';
import { classNames } from '../utils';
import { Search, FileText, Printer, Pencil, Trash2 } from 'lucide-react';
import DeleteConfirmModal from './DeleteConfirmModal';

export default function OrderListView() {
  const { orders, navigateToView, deleteOrder } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);

  const filteredOrders = orders.filter(o => 
    o.instansi.toLowerCase().includes(searchTerm.toLowerCase()) || 
    o.noOrder.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteClick = (orderId: string) => {
    setOrderToDelete(orderId);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    if (orderToDelete) {
      deleteOrder(orderToDelete);
      setShowDeleteModal(false);
      setOrderToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setOrderToDelete(null);
  };

  return (
    <div className="flex-1 flex flex-col gap-6">
      
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-800 text-lg">Semua Order</h3>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Cari order..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700 shadow-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer / Komunitas</th>
                <th className="px-5 py-3">Detail</th>
                <th className="px-5 py-3 text-center">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order, idx) => (
                  <tr key={order.id} className={idx % 2 === 0 ? '' : 'bg-slate-50/20'}>
                    <td className="px-5 py-4 align-middle">
                      <div className="font-mono text-indigo-600">{order.noOrder}</div>
                      <div className="text-xs text-slate-400 mt-1">DL: {order.deadline}</div>
                    </td>
                    <td className="px-5 py-4 align-middle">
                      <div className="font-semibold text-slate-800">{order.instansi}</div>
                      <div className="text-xs text-slate-500">{order.customerName}</div>
                    </td>
                    <td className="px-5 py-4 align-middle">
                      <div className="font-semibold text-slate-800">{order.productType}</div>
                      <div className="text-xs text-slate-500">{order.qty} pcs</div>
                    </td>
                    <td className="px-5 py-4 align-middle text-center">
                      <span className={classNames(
                        "px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider",
                        order.status === 'Selesai' ? "bg-emerald-100 text-emerald-700" :
                        order.status === 'Order Masuk' ? "bg-slate-100 text-slate-600" :
                        "bg-indigo-100 text-indigo-700"
                      )}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 align-middle">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => navigateToView('new-order', order.id)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded transition-colors"
                          title="Edit Order"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(order.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded transition-colors"
                          title="Hapus Order"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => navigateToView('invoice', order.id)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded transition-colors"
                          title="Lihat Invoice"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => navigateToView('spk', order.id)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors"
                          title="Lihat SPK"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400 text-sm">
                    Tidak ada data order ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <DeleteConfirmModal 
        isOpen={showDeleteModal}
        title="Hapus Order"
        message="Apakah Anda yakin ingin menghapus order ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
