import React, { useRef } from 'react';
import { useAppContext } from '../AppContext';
import { formatRupiah, exportElementAsPng, exportElementAsPdf } from '../utils';
import { Printer, ArrowLeft, Image as ImageIcon, FileText } from 'lucide-react';

export default function InvoiceView() {
  const { orders, selectedOrderId, navigateToView } = useAppContext();
  const order = orders.find(o => o.id === selectedOrderId);
  const printRef = useRef<HTMLDivElement | null>(null);

  const handleExportPng = async () => {
    if (!printRef.current) return;

    try {
      const result = await exportElementAsPng(printRef.current, `${order?.noOrder}-invoice`);
      if (!result.withinLimit) {
        alert(`PNG berhasil diunduh (${Math.round(result.size / 1024)} KB), tetapi melebihi batas 1 MB.`);
      }
    } catch (error) {
      console.error(error);
      alert('Gagal mengekspor invoice menjadi PNG.');
    }
  };

  const handleExportPdf = async () => {
    if (!printRef.current) return;

    try {
      const result = await exportElementAsPdf(printRef.current, `${order?.noOrder}-invoice`);
      if (!result.withinLimit) {
        alert(`PDF berhasil diunduh (${Math.round(result.size / 1024)} KB), tetapi melebihi batas 1 MB.`);
      }
    } catch (error) {
      console.error(error);
      alert('Gagal mengekspor invoice menjadi PDF.');
    }
  };

  if (!order) return <div className="text-center text-slate-500 mt-10">Pilih order dari menu Manajemen Order untuk melihat Invoice.</div>;

  const total = order.totalOrder;
  const remaining = total - order.dp;

  // Safely construct invoice ID from noOrder
  const parts = order.noOrder.split('-');
  const invoiceId = parts.length >= 3 ? `${parts[1]}-${parts[2]}` : order.noOrder;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-4xl mx-auto w-full print:p-0 print:m-0">
      
      {/* Actions (Hidden on Print) */}
      <div className="flex items-center justify-between print:hidden">
        <button onClick={() => navigateToView('orders')} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar
        </button>
        <div className="flex items-center gap-2">
          <button onClick={handleExportPng} className="flex items-center gap-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors shadow-sm">
            <ImageIcon className="w-4 h-4" /> Ekspor PNG
          </button>
          <button onClick={handleExportPdf} className="flex items-center gap-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors shadow-sm">
            <FileText className="w-4 h-4" /> Ekspor PDF
          </button>
          <button onClick={handlePrint} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm">
            <Printer className="w-4 h-4" /> Cetak
          </button>
        </div>
      </div>

      {/* Invoice Page */}
      <div ref={printRef} className="bg-white p-8 sm:p-12 rounded-xl shadow-sm border border-slate-200 print:border-none print:shadow-none print:p-0 min-h-[800px] flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b border-slate-100 pb-8 mb-8">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-white text-xl">K</div>
             <div>
               <div className="font-bold text-xl text-slate-900 tracking-tight">KonveksiFlow</div>
               <p className="text-slate-500 text-xs mt-1">Sistem Manajemen Produksi Cerdas.</p>
             </div>
          </div>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-slate-900 uppercase tracking-wider mb-1">Invoice</h1>
            <p className="text-slate-500 font-mono text-sm">#INV-{invoiceId}</p>
            <p className="text-slate-400 text-xs mt-1">Tanggal: {order.date}</p>
          </div>
        </div>

        {/* Customer Info */}
        <div className="flex justify-between mb-10">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Ditagihkan Kepada:</p>
            <p className="text-base font-bold text-slate-900">{order.instansi}</p>
            <p className="text-slate-600 text-sm font-medium">{order.customerName}</p>
            <p className="text-slate-500 text-xs mt-1 max-w-[200px]">{order.address}</p>
            <p className="text-slate-500 text-xs mt-1">{order.phone}</p>
            <p className="text-slate-500 text-xs mt-1">Total Order: {formatRupiah(order.totalOrder)}</p>
            <p className="text-slate-500 text-xs mt-1">DP: {formatRupiah(order.dp)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Status Pembayaran</p>
            <span className="inline-block px-3 py-1 bg-rose-50 text-rose-600 font-bold rounded text-xs uppercase tracking-widest border border-rose-100">Unpaid</span>
          </div>
        </div>

        {/* Items Table */}
        <div className="flex-1 mt-4">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 px-2 font-bold text-slate-700">Deskripsi Produk</th>
                <th className="py-3 px-2 font-bold text-slate-700 text-center">Qty</th>
                <th className="py-3 px-2 font-bold text-slate-700 text-right">Harga Satuan</th>
                <th className="py-3 px-2 font-bold text-slate-700 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <tr>
                <td className="py-5 px-2 align-top">
                  <p className="font-semibold text-slate-900">{order.productType} Custom</p>
                  <p className="text-xs text-slate-500 mt-1">No. Psnan: {order.noOrder}</p>
                </td>
                <td className="py-5 px-2 align-top text-center">
                  <span className="font-semibold text-slate-900">{order.qty} pcs</span>
                </td>
                <td className="py-5 px-2 align-top text-right">
                  <span className="text-slate-600">{formatRupiah(order.price)}</span>
                </td>
                <td className="py-5 px-2 align-top text-right">
                  <span className="font-bold text-slate-900">{formatRupiah(total)}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="flex justify-end pt-6 border-t border-slate-200 mt-8">
          <div className="w-72">
            <div className="flex justify-between items-center mb-3 text-sm">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-semibold text-slate-800">{formatRupiah(total)}</span>
            </div>
            <div className="flex justify-between items-center mb-3 text-sm">
              <span className="text-slate-500">Pajak (0%)</span>
              <span className="font-semibold text-slate-800">Rp 0</span>
            </div>
            <div className="flex justify-between items-center mb-3 text-sm">
              <span className="text-slate-500">DP Dibayar</span>
              <span className="font-semibold text-slate-800">{formatRupiah(order.dp)}</span>
            </div>
            <div className="flex justify-between items-center bg-slate-50 border border-slate-100 p-4 rounded-lg mb-8">
              <div>
                <div className="text-slate-500 text-xs">Total Tagihan</div>
                <div className="font-bold text-slate-900">{formatRupiah(total)}</div>
              </div>
              <div className="text-right">
                <div className="text-slate-500 text-xs">Sisa Bayar</div>
                <div className="font-bold text-emerald-600 text-xl">{formatRupiah(remaining)}</div>
              </div>
            </div>
            
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Informasi Pembayaran</p>
              <div className="text-xs text-slate-600 space-y-1 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <p className="font-bold text-slate-800">BCA - 890123456</p>
                <p>a.n KonveksiFlow Nusantara</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 pt-6 border-t border-slate-100 text-xs text-slate-400">
          Terima kasih atas pesanan Anda. Hubungi kami jika ada pertanyaan mengenai tagihan ini.
        </div>

      </div>
    </div>
  );
}
