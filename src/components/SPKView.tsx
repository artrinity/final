import React, { useRef } from 'react';
import { useAppContext } from '../AppContext';
import { OrderStatus } from '../types';
import { WORKFLOW_STAGES } from '../mockData';
import { ArrowLeft, Printer, Image as ImageIcon, Box, FileText } from 'lucide-react';
import { exportElementAsPng, exportElementAsPdf } from '../utils';

export default function SPKView() {
  const { orders, selectedOrderId, updateOrderStatus, navigateToView } = useAppContext();
  const order = orders.find(o => o.id === selectedOrderId);
  const exportRef = useRef<HTMLDivElement | null>(null);

  if (!order) return <div className="text-center text-slate-500 mt-10">Pilih order dari menu Manajemen Order untuk melihat SPK.</div>;

  const handlePrint = () => {
    window.print();
  };

  const handleExportPng = async () => {
    if (!exportRef.current) return;

    try {
      const result = await exportElementAsPng(exportRef.current, `${order?.noOrder}-spk`);
      if (!result.withinLimit) {
        alert(`PNG berhasil diunduh (${Math.round(result.size / 1024)} KB), tetapi melebihi batas 1 MB.`);
      }
    } catch (error) {
      console.error(error);
      alert('Gagal mengekspor SPK menjadi PNG.');
    }
  };

  const handleExportPdf = async () => {
    if (!exportRef.current) return;

    try {
      const result = await exportElementAsPdf(exportRef.current, `${order?.noOrder}-spk`);
      if (!result.withinLimit) {
        alert(`PDF berhasil diunduh (${Math.round(result.size / 1024)} KB), tetapi melebihi batas 1 MB.`);
      }
    } catch (error) {
      console.error(error);
      alert('Gagal mengekspor SPK menjadi PDF.');
    }
  };

  // Compute current workflow index once (not per iteration)
  const currentIndex = WORKFLOW_STAGES.indexOf(order.status);

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-4xl mx-auto w-full print:p-0 print:m-0">
      
      {/* Actions & Status Editor (Hidden on Print) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <button onClick={() => navigateToView('orders')} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar
        </button>
        
        <div className="flex border border-slate-200 bg-white rounded-lg shadow-sm divide-x divide-slate-200">
           <div className="px-3 py-1.5 flex items-center gap-2">
             <span className="text-xs font-bold text-slate-500 uppercase">Status:</span>
             <select 
               value={order.status} 
               onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
               className="bg-transparent border-none text-sm font-bold text-indigo-600 focus:ring-0 outline-none p-0 cursor-pointer"
             >
               {WORKFLOW_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
             </select>
           </div>
           <div className="px-2 py-1.5 flex items-center gap-2">
               <button onClick={handleExportPng} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-semibold px-2 transition-colors">
                 <ImageIcon className="w-4 h-4" /> Ekspor PNG
               </button>
               <button onClick={handleExportPdf} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-semibold px-2 transition-colors">
                 <FileText className="w-4 h-4" /> Ekspor PDF
               </button>
               <button onClick={handlePrint} className="flex items-center gap-2 text-slate-600 hover:text-emerald-600 text-sm font-semibold px-2 transition-colors">
                 <Printer className="w-4 h-4" /> Cetak
               </button>
           </div>
        </div>
      </div>

      {/* Workflow Progress (Hidden on Print) */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:hidden">
        <div className="flex justify-between relative px-2">
          <div className="absolute top-1/2 left-4 right-4 h-0.5 -translate-y-1/2 bg-slate-100 z-0" />
          
          {WORKFLOW_STAGES.map((stage, idx) => {
            const isActive = idx === currentIndex;
            const isPast = idx <= currentIndex;
            
            return (
              <div key={stage} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                  isActive ? 'bg-indigo-600 border-indigo-600 scale-125' : 
                  isPast ? 'bg-emerald-500 border-emerald-500' : 
                  'bg-white border-slate-300'
                }`}>
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-wider absolute top-6 whitespace-nowrap ${
                  isActive ? 'text-indigo-600' : isPast ? 'text-slate-700' : 'text-slate-400'
                }`}>{stage}</span>
              </div>
            )
          })}
        </div>
        <div className="h-6"></div> {/* Spacer for absolute labels */}
      </div>

      {/* SPK Document */}
      <div ref={exportRef} className="bg-white p-8 sm:p-12 rounded-xl border border-slate-200 shadow-sm print:border-none print:shadow-none print:p-0 min-h-[800px]">
        
        <div className="text-center mb-10 pb-6 border-b border-slate-200">
           <h1 className="font-bold text-2xl text-slate-900 tracking-tight mb-1 uppercase">Surat Perintah Kerja</h1>
           <p className="text-slate-500 font-mono text-sm">{order.noOrder}</p>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-10">
           <div>
             <table className="w-full text-sm">
               <tbody>
                 <tr><td className="py-1.5 text-slate-500 w-1/3">Tanggal Masuk</td><td className="py-1.5 font-bold text-slate-800">{order.date}</td></tr>
                 <tr><td className="py-1.5 text-slate-500 w-1/3">Deadline Jahit</td><td className="py-1.5 font-black text-amber-600">{order.deadline}</td></tr>
                 <tr><td className="py-1.5 text-slate-500 w-1/3">Jenis Produk</td><td className="py-1.5 font-bold text-slate-800">{order.productType}</td></tr>
                 <tr><td className="py-1.5 text-slate-500 w-1/3">Total Qty</td><td className="py-1.5 font-bold text-slate-800">{order.qty} pcs</td></tr>
               </tbody>
             </table>
           </div>
           <div>
             <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Customer Info</p>
                <p className="font-bold text-slate-800">{order.instansi}</p>
                <p className="text-slate-600 text-sm">{order.customerName}</p>
                <p className="text-slate-500 text-xs mt-1">{order.phone}</p>
             </div>
           </div>
        </div>

        <div className="grid grid-cols-2 gap-10 mb-12 border-t border-slate-100 pt-8">
          
          {/* Sizes Box */}
          <div>
             <h3 className="font-bold text-slate-800 mb-4 text-sm flex items-center gap-2 border-b border-slate-100 pb-2"><Box className="w-4 h-4 text-slate-400"/> Detail Ukuran</h3>
             
             {order.sizeMode === 'rekap' ? (
               <table className="w-full text-sm border-collapse">
                 <thead>
                   <tr className="bg-slate-50">
                     <th className="py-2 px-3 text-left border border-slate-200 font-semibold text-slate-600">Size</th>
                     <th className="py-2 px-3 text-center border border-slate-200 font-semibold text-slate-600 w-20">Qty</th>
                   </tr>
                 </thead>
                 <tbody>
                    {(Object.entries(order.sizeRekap) as [string, number][]).map(([size, count]) => count > 0 && (
                      <tr key={size}>
                        <td className="py-2 px-3 border border-slate-200 font-bold text-slate-800">{size}</td>
                        <td className="py-2 px-3 border border-slate-200 text-center font-bold text-slate-800">{count}</td>
                      </tr>
                    ))}
                 </tbody>
               </table>
             ) : (
               <table className="w-full text-[11px] sm:text-xs border-collapse">
                 <thead>
                   <tr className="bg-slate-50">
                     <th className="py-1.5 px-2 text-left border border-slate-200 font-semibold text-slate-600">Nama</th>
                     <th className="py-1.5 px-2 text-center border border-slate-200 font-semibold text-slate-600 w-12">Sz</th>
                     <th className="py-1.5 px-2 text-center border border-slate-200 font-semibold text-slate-600 w-12">No</th>
                   </tr>
                 </thead>
                 <tbody>
                    {order.sizeDetails.map((detail) => (
                      <tr key={detail.id}>
                        <td className="py-1.5 px-2 border border-slate-200 font-medium text-slate-800 truncate max-w-[100px]">{detail.namaJersey || detail.nama}</td>
                        <td className="py-1.5 px-2 border border-slate-200 text-center font-bold text-slate-800">{detail.size}</td>
                        <td className="py-1.5 px-2 border border-slate-200 text-center font-medium text-slate-600">{detail.nomor}</td>
                      </tr>
                    ))}
                 </tbody>
               </table>
             )}
          </div>

          {/* Mockups Box */}
          <div>
             <h3 className="font-bold text-slate-800 mb-4 text-sm flex items-center gap-2 border-b border-slate-100 pb-2"><ImageIcon className="w-4 h-4 text-slate-400"/> Visual Mockup</h3>
             <div className="grid grid-cols-1 gap-4">
                <div className="aspect-video rounded-lg border border-slate-200 overflow-hidden relative bg-slate-50">
                   {order.mockupFront ? (
                     <img src={order.mockupFront} className="absolute inset-0 w-full h-full object-contain p-2" alt="Mockup Front" />
                   ) : (
                     <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-xs font-medium">No Front Design</div>
                   )}
                </div>
                <div className="aspect-video rounded-lg border border-slate-200 overflow-hidden relative bg-slate-50">
                   {order.mockupBack ? (
                     <img src={order.mockupBack} className="absolute inset-0 w-full h-full object-contain p-2" alt="Mockup Back" />
                   ) : (
                     <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-xs font-medium">No Back Design</div>
                   )}
                </div>
             </div>
          </div>

        </div>

        {/* Footer signature line */}
        <div className="flex justify-between mt-16 pt-8 border-t border-slate-200 text-center text-sm font-semibold text-slate-500 print:pt-4">
          <div className="w-32">
            <p className="mb-16">Bagian Produksi</p>
            <div className="border-b border-slate-400"></div>
          </div>
          <div className="w-32">
            <p className="mb-16">Quality Control</p>
            <div className="border-b border-slate-400"></div>
          </div>
        </div>

      </div>
    </div>
  );
}
