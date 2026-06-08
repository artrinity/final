import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../AppContext';
import { Order, ProductType, SizeMode, SizeRekap, SizeDetail } from '../types';
import { Upload, Plus, Trash2, X } from 'lucide-react';
import { classNames } from '../utils';

export default function NewOrderView() {
  const { addOrder, updateOrder, orders, selectedOrderId } = useAppContext();


  const [existingOrder, setExistingOrder] = useState<Order | null>(null);

  // Basic Form State
  const [customerName, setCustomerName] = useState('');
  const [instansi, setInstansi] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  const [deadline, setDeadline] = useState('');
  const [productType, setProductType] = useState<ProductType>('Jersey');
  const [price, setPrice] = useState(120000);
  const [dp, setDp] = useState(0);
  
  // Size Form State
  const [sizeMode, setSizeMode] = useState<SizeMode>('rekap');
  const [sizeRekap, setSizeRekap] = useState<SizeRekap>({ XS: 0, S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
  const [sizeDetails, setSizeDetails] = useState<SizeDetail[]>([]);
  
  const [detailInput, setDetailInput] = useState({ nama: '', size: 'L', nomor: '', namaJersey: '' });

  // Mockup Images (using dummy urls for presentation)
  const [mockupFront, setMockupFront] = useState<string | null>(null);
  const [mockupBack, setMockupBack] = useState<string | null>(null);

  // File Input Refs
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  // HPP State
  const [kainMeter, setKainMeter] = useState(0);
  const [kainHargaPerMeter, setKainHargaPerMeter] = useState(0);
  const [sublimMeter, setSublimMeter] = useState(0);
  const [sublimHargaPerMeter, setSublimHargaPerMeter] = useState(0);
  const [jahitHargaPerPcs, setJahitHargaPerPcs] = useState(0);


  // Computed Total Qty (MUST be before HPP calculations)
  const totalQty = sizeMode === 'rekap' 
    ? (Object.values(sizeRekap) as number[]).reduce((sum, val) => sum + (val || 0), 0)
    : sizeDetails.length;

  const orderTotal = totalQty * price;

  // Computed HPP
  const hppKainTotal = kainMeter * kainHargaPerMeter;
  const hppSublimTotal = sublimMeter * sublimHargaPerMeter;
  const hppJahitTotal = jahitHargaPerPcs * totalQty;
  useEffect(() => {
    if (selectedOrderId) {
      const orderToEdit = orders.find(o => o.id === selectedOrderId);
      if (orderToEdit) {
        setExistingOrder(orderToEdit);
        setCustomerName(orderToEdit.customerName);
        setInstansi(orderToEdit.instansi);
        setPhone(orderToEdit.phone || '');
        setAddress(orderToEdit.address || '');
        setDeadline(orderToEdit.deadline);
        setProductType(orderToEdit.productType);
        setPrice(orderToEdit.price);
        setSizeMode(orderToEdit.sizeMode);
        setSizeRekap(orderToEdit.sizeRekap);
        setSizeDetails(orderToEdit.sizeDetails);
        setMockupFront(orderToEdit.mockupFront || null);
        setMockupBack(orderToEdit.mockupBack || null);
        setDp(orderToEdit.dp || 0);
        
        // Handle both old and new HPP structure
        try {
          if (typeof orderToEdit.hpp.kain === 'object' && orderToEdit.hpp.kain !== null) {
            setKainMeter((orderToEdit.hpp.kain as any).meter || 0);
            setKainHargaPerMeter((orderToEdit.hpp.kain as any).hargaPerMeter || 0);
            setSublimMeter((orderToEdit.hpp.sublim as any).meter || 0);
            setSublimHargaPerMeter((orderToEdit.hpp.sublim as any).hargaPerMeter || 0);
            setJahitHargaPerPcs((orderToEdit.hpp.jahit as any).hargaPerPcs || 0);
          } else {
            // Old structure - set defaults
            setKainMeter(0);
            setKainHargaPerMeter(0);
            setSublimMeter(0);
            setSublimHargaPerMeter(0);
            setJahitHargaPerPcs(0);
          }
        } catch (e) {
          console.error('Error loading HPP:', e);
          setKainMeter(0);
          setKainHargaPerMeter(0);
          setSublimMeter(0);
          setSublimHargaPerMeter(0);
          setJahitHargaPerPcs(0);
        }
      }
    } else {
      setExistingOrder(null);
      setCustomerName('');
      setInstansi('');
      setPhone('');
      setAddress('');
      setDeadline('');
      setProductType('Jersey');
      setPrice(120000);
      setSizeMode('rekap');
      setSizeRekap({ XS: 0, S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
      setSizeDetails([]);
      setMockupFront(null);
      setMockupBack(null);
      setDp(0);
      setKainMeter(0);
      setKainHargaPerMeter(0);
      setSublimMeter(0);
      setSublimHargaPerMeter(0);
      setJahitHargaPerPcs(0);
    }
  }, [selectedOrderId, orders]);

  const handleCreate = () => {
    console.log('handleCreate called', {customerName, instansi, totalQty });
    if (!customerName || !instansi || totalQty === 0) {
      console.log('Validation failed');
      return;
    }

    if (existingOrder) {
      updateOrder({
        ...existingOrder,
        deadline: deadline || existingOrder.deadline,
        customerName,
        instansi,
        phone,
        address,
        productType,
        qty: totalQty,
        price,
        dp,
        totalOrder: orderTotal,
        sizeMode,
        sizeRekap,
        sizeDetails,
        mockupFront,
        mockupBack,
        hpp: {
          kain: { meter: kainMeter, hargaPerMeter: kainHargaPerMeter },
          sublim: { meter: sublimMeter, hargaPerMeter: sublimHargaPerMeter },
          jahit: { hargaPerPcs: jahitHargaPerPcs },
        },
      });
      return;
    }

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      noOrder: `ORD-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      deadline: deadline || new Date().toISOString().split('T')[0],
      customerName,
      instansi,
      phone,
      address,
      productType,
      qty: totalQty,
      price,
      dp,
      totalOrder: orderTotal,
      sizeMode,
      sizeRekap,
      sizeDetails,
      mockupFront,
      mockupBack,
      hpp: {
        kain: { meter: kainMeter, hargaPerMeter: kainHargaPerMeter },
        sublim: { meter: sublimMeter, hargaPerMeter: sublimHargaPerMeter },
        jahit: { hargaPerPcs: jahitHargaPerPcs },
      },
      status: 'Order Masuk'
    };

    addOrder(newOrder);
  };

  const handleAddDetail = () => {
    if (!detailInput.nama) return;
    setSizeDetails([...sizeDetails, { ...detailInput, id: Math.random().toString() }]);
    setDetailInput({ nama: '', size: 'L', nomor: '', namaJersey: '' });
  };

  const removeDetail = (id: string) => {
    setSizeDetails(sizeDetails.filter(d => d.id !== id));
  };
  
  // Handle file upload for mockup
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file is image
      if (!file.type.startsWith('image/')) {
        alert('Harap upload file gambar (PNG, JPG, etc)');
        return;
      }

      // Read file as base64 or create object URL
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (side === 'front') {
          setMockupFront(result);
        } else {
          setMockupBack(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeMockup = (side: 'front' | 'back') => {
    if (side === 'front') {
      setMockupFront(null);
      if (frontInputRef.current) frontInputRef.current.value = '';
    } else {
      setMockupBack(null);
      if (backInputRef.current) backInputRef.current.value = '';
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-5xl mx-auto w-full">
      
      {/* Box 1: Data Pelanggan & Produk */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-5 text-base border-b border-slate-100 pb-3">Data Pelanggan & Produk</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="space-y-4">
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nama Customer</label>
               <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" />
             </div>
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nama Instansi / Komunitas</label>
               <input type="text" value={instansi} onChange={e => setInstansi(e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" />
             </div>
             <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">No. HP</label>
                 <input type="text" value={phone} onChange={e => setPhone(e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" />
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Deadline</label>
                 <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" />
               </div>
             </div>
           </div>
           
           <div className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Jenis Produk</label>
                 <select value={productType} onChange={e => setProductType(e.target.value as ProductType)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700">
                   <option value="Jersey">Jersey</option>
                   <option value="Kaos">Kaos</option>
                   <option value="Polo">Polo</option>
                   <option value="Hoodie">Hoodie</option>
                   <option value="Jaket">Jaket</option>
                 </select>
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Harga per Pcs (Rp)</label>
                 <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" />
               </div>
             </div>
             <div className="grid grid-cols-2 gap-4 mt-4">
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">DP (Rp)</label>
                 <input type="number" value={dp} onChange={e => setDp(Number(e.target.value))} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" />
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Order (Rp)</label>
                 <div className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-800">Rp {orderTotal.toLocaleString('id-ID')}</div>
               </div>
             </div>
             
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Alamat Pengiriman</label>
               <textarea rows={3} value={address} onChange={e => setAddress(e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700"></textarea>
             </div>
           </div>
        </div>
      </div>

      {/* Box 2: Ukuran */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-5 border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-base border-slate-100">Detail Ukuran</h3>
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button onClick={() => setSizeMode('rekap')} className={classNames("px-3 py-1.5 rounded-md text-xs font-bold transition-all", sizeMode === 'rekap' ? "bg-white text-slate-800 shadow-sm" : "text-slate-500")}>Rekap Size</button>
              <button onClick={() => setSizeMode('detail')} className={classNames("px-3 py-1.5 rounded-md text-xs font-bold transition-all", sizeMode === 'detail' ? "bg-white text-slate-800 shadow-sm" : "text-slate-500")}>Detail Pemakai</button>
            </div>
        </div>

        {sizeMode === 'rekap' && (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
              <div key={sz} className="text-center">
                <label className="block text-xs font-bold text-slate-500 mb-1">{sz}</label>
                <input 
                  type="number" min="0" 
                  value={sizeRekap[sz]} 
                  onChange={e => setSizeRekap({...sizeRekap, [sz]: Number(e.target.value)})} 
                  className="w-full px-3 py-2 bg-white border border-slate-200 text-center rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none font-bold text-sm text-slate-700" 
                />
              </div>
            ))}
          </div>
        )}

        {sizeMode === 'detail' && (
          <div>
            <div className="flex gap-2 items-end mb-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Nama</label>
                <input type="text" value={detailInput.nama} onChange={e=>setDetailInput({...detailInput, nama: e.target.value})} className="w-full px-2 py-1.5 text-sm bg-white border border-slate-200 rounded focus:border-emerald-500 outline-none" />
              </div>
              <div className="w-20">
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Size</label>
                <select value={detailInput.size} onChange={e=>setDetailInput({...detailInput, size: e.target.value})} className="w-full px-2 py-1.5 text-sm bg-white border border-slate-200 rounded focus:border-emerald-500 outline-none">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="w-20">
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">No</label>
                <input type="text" value={detailInput.nomor} onChange={e=>setDetailInput({...detailInput, nomor: e.target.value})} className="w-full px-2 py-1.5 text-sm bg-white border border-slate-200 rounded focus:border-emerald-500 outline-none text-center" />
              </div>
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Nama Punggung</label>
                <input type="text" value={detailInput.namaJersey} onChange={e=>setDetailInput({...detailInput, namaJersey: e.target.value})} className="w-full px-2 py-1.5 text-sm bg-white border border-slate-200 rounded focus:border-emerald-500 outline-none uppercase" />
              </div>
              <button onClick={handleAddDetail} className="bg-emerald-600 text-white px-3 py-1.5 rounded hover:bg-emerald-700 transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {sizeDetails.length > 0 && (
              <div className="max-h-60 overflow-y-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 sticky top-0">
                    <tr>
                      <th className="py-2 px-3 font-semibold border-b border-slate-200">Nama</th>
                      <th className="py-2 px-3 font-semibold border-b border-slate-200 text-center">Size</th>
                      <th className="py-2 px-3 font-semibold border-b border-slate-200 text-center">No</th>
                      <th className="py-2 px-3 font-semibold border-b border-slate-200">Nama Punggung</th>
                      <th className="py-2 px-3 font-semibold border-b border-slate-200"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sizeDetails.map(d => (
                      <tr key={d.id} className="hover:bg-slate-50 group">
                        <td className="py-2 px-3 font-medium text-slate-800">{d.nama}</td>
                        <td className="py-2 px-3 text-center">{d.size}</td>
                        <td className="py-2 px-3 text-center text-slate-600">{d.nomor}</td>
                        <td className="py-2 px-3 uppercase text-slate-700">{d.namaJersey}</td>
                        <td className="py-2 px-3 text-right">
                           <button onClick={() => removeDetail(d.id)} className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"><Trash2 className="w-4 h-4"/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-500">Total Quantity</span>
          <span className="text-xl font-bold text-slate-800">{totalQty} pcs</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Box 3: Mockup Box */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
           <h3 className="font-bold text-slate-800 mb-4 text-base border-b border-slate-100 pb-3">Mockup Design</h3>
           <div className="grid grid-cols-2 gap-4 flex-1">
             {/* Front Mockup */}
             <div className="relative">
               <input 
                 ref={frontInputRef}
                 type="file" 
                 accept="image/*"
                 onChange={(e) => handleFileUpload(e, 'front')}
                 className="hidden"
               />
               <div 
                 onClick={() => frontInputRef.current?.click()}
                 className="border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center p-4 cursor-pointer hover:border-emerald-500 hover:bg-slate-50 transition-colors group relative min-h-[140px] overflow-hidden"
               >
                 {mockupFront ? (
                   <>
                     <img src={mockupFront} alt="Mockup Front" className="absolute inset-0 w-full h-full object-cover rounded-lg" />
                     <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center">
                       <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                           onClick={(e) => {
                             e.stopPropagation();
                             removeMockup('front');
                           }}
                           className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                         >
                           <X className="w-4 h-4" />
                         </button>
                       </div>
                     </div>
                   </>
                 ) : (
                   <>
                     <Upload className="w-5 h-5 text-slate-400 mb-1 group-hover:text-emerald-500" />
                     <span className="text-xs font-semibold text-slate-500 group-hover:text-emerald-600 text-center">Upload Mockup Depan</span>
                   </>
                 )}
               </div>
             </div>

             {/* Back Mockup */}
             <div className="relative">
               <input 
                 ref={backInputRef}
                 type="file" 
                 accept="image/*"
                 onChange={(e) => handleFileUpload(e, 'back')}
                 className="hidden"
               />
               <div 
                 onClick={() => backInputRef.current?.click()}
                 className="border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center p-4 cursor-pointer hover:border-emerald-500 hover:bg-slate-50 transition-colors group relative min-h-[140px] overflow-hidden"
               >
                 {mockupBack ? (
                   <>
                     <img src={mockupBack} alt="Mockup Back" className="absolute inset-0 w-full h-full object-cover rounded-lg" />
                     <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center">
                       <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                           onClick={(e) => {
                             e.stopPropagation();
                             removeMockup('back');
                           }}
                           className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                         >
                           <X className="w-4 h-4" />
                         </button>
                       </div>
                     </div>
                   </>
                 ) : (
                   <>
                     <Upload className="w-5 h-5 text-slate-400 mb-1 group-hover:text-emerald-500" />
                     <span className="text-xs font-semibold text-slate-500 group-hover:text-emerald-600 text-center">Upload Mockup Belakang</span>
                   </>
                 )}
               </div>
             </div>
           </div>
        </div>

        {/* Box 4: HPP Box */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
           <h3 className="font-bold text-slate-800 mb-4 text-base border-b border-slate-100 pb-3">Komponen HPP <span className="text-xs font-normal text-slate-400 ml-2">(Estimasi)</span></h3>
           <div className="space-y-4 flex-1">
             {/* Bahan / Kain */}
             <div className="space-y-2">
               <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bahan / Kain</label>
               <div className="grid grid-cols-2 gap-2">
                 <div>
                   <label className="block text-[9px] font-semibold text-slate-400 mb-1">Meter</label>
                   <input 
                     type="number" 
                     step="0.1"
                     value={kainMeter} 
                     onChange={e => setKainMeter(Number(e.target.value))} 
                     className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" 
                     placeholder="0.0"
                   />
                 </div>
                 <div>
                   <label className="block text-[9px] font-semibold text-slate-400 mb-1">Harga/Meter</label>
                   <input 
                     type="number" 
                     value={kainHargaPerMeter} 
                     onChange={e => setKainHargaPerMeter(Number(e.target.value))} 
                     className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" 
                     placeholder="0"
                   />
                 </div>
               </div>
               <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                 <div className="text-xs text-slate-500">Total: <span className="font-bold text-slate-700">Rp {hppKainTotal.toLocaleString('id-ID')}</span></div>
               </div>
             </div>

             {/* Sublim / Printing */}
             <div className="space-y-2">
               <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ongkos Sublim / Printing</label>
               <div className="grid grid-cols-2 gap-2">
                 <div>
                   <label className="block text-[9px] font-semibold text-slate-400 mb-1">Meter</label>
                   <input 
                     type="number" 
                     step="0.1"
                     value={sublimMeter} 
                     onChange={e => setSublimMeter(Number(e.target.value))} 
                     className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" 
                     placeholder="0.0"
                   />
                 </div>
                 <div>
                   <label className="block text-[9px] font-semibold text-slate-400 mb-1">Harga/Meter</label>
                   <input 
                     type="number" 
                     value={sublimHargaPerMeter} 
                     onChange={e => setSublimHargaPerMeter(Number(e.target.value))} 
                     className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" 
                     placeholder="0"
                   />
                 </div>
               </div>
               <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                 <div className="text-xs text-slate-500">Total: <span className="font-bold text-slate-700">Rp {hppSublimTotal.toLocaleString('id-ID')}</span></div>
               </div>
             </div>

             {/* Jahit */}
             <div className="space-y-2">
               <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ongkos Jahit / PCS</label>
               <input 
                 type="number" 
                 value={jahitHargaPerPcs} 
                 onChange={e => setJahitHargaPerPcs(Number(e.target.value))} 
                 className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm text-slate-700" 
                 placeholder="0"
               />
               <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                 <div className="text-xs text-slate-500">Qty: <span className="font-bold text-slate-700">{totalQty} pcs</span> × Rp {jahitHargaPerPcs.toLocaleString('id-ID')} = <span className="font-bold text-slate-700">Rp {hppJahitTotal.toLocaleString('id-ID')}</span></div>
               </div>
             </div>

             {/* Total HPP */}
             <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mt-4">
               <div className="text-xs text-emerald-700">
                 <div className="font-semibold mb-2">Total HPP:</div>
                 <div className="flex items-center justify-between text-sm font-bold text-emerald-900">
                   Rp {(hppKainTotal + hppSublimTotal + hppJahitTotal).toLocaleString('id-ID')}
                 </div>
               </div>
             </div>
           </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 pb-8">
        <button 
          onClick={handleCreate} 
          disabled={!customerName || !instansi || totalQty === 0}
          className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2"
        >
          {existingOrder ? 'Perbarui Order' : 'Simpan Order'}
        </button>
      </div>

    </div>
  );
}
