import { Order } from './types';

export const initialOrders: Order[] = [
  {
    id: '1',
    noOrder: 'ORD-2025-001',
    date: '2025-07-01',
    deadline: '2025-07-20',
    customerName: 'Budi Santoso',
    instansi: 'Komunitas Futsal Garuda',
    phone: '081234567890',
    address: 'Jl. Merdeka No 1, Jakarta',
    productType: 'Jersey',
    qty: 50,
    price: 120000,
    dp: 500000,
    totalOrder: 6000000,
    sizeMode: 'rekap',
    sizeRekap: { XS: 2, S: 8, M: 15, L: 12, XL: 8, XXL: 5 },
    sizeDetails: [],
    mockupFront: 'https://images.unsplash.com/photo-1577223625816-7546f13ae25c?auto=format&fit=crop&q=80&w=400',
    mockupBack: 'https://images.unsplash.com/photo-1577223625816-7546f13ae25c?auto=format&fit=crop&q=80&w=400',
    hpp: {
      kain: { meter: 50, hargaPerMeter: 40000 },
      sublim: { meter: 50, hargaPerMeter: 20000 },
      jahit: { hargaPerPcs: 15000 }
    },
    status: 'Jahit'
  },
  {
    id: '2',
    noOrder: 'ORD-2025-002',
    date: '2025-07-02',
    deadline: '2025-07-25',
    customerName: 'Andi Supriadi',
    instansi: 'Tim Voli Rajawali',
    phone: '081987654321',
    address: 'Jl. Sudirman 45, Bandung',
    productType: 'Kaos',
    qty: 24,
    price: 85000,
    dp: 300000,
    totalOrder: 2040000,
    sizeMode: 'detail',
    sizeRekap: { XS: 0, S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
    sizeDetails: [
       { id: 'd1', nama: 'Andi', size: 'L', nomor: '10', namaJersey: 'ANDI' },
       { id: 'd2', nama: 'Budi', size: 'XL', nomor: '7', namaJersey: 'BUDI' },
       { id: 'd3', nama: 'Citra', size: 'M', nomor: '9', namaJersey: 'CITRA' },
    ],
    mockupFront: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=400',
    mockupBack: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=400',
    hpp: {
      kain: { meter: 24, hargaPerMeter: 33000 },
      sublim: { meter: 0, hargaPerMeter: 0 },
      jahit: { hargaPerPcs: 12500 }
    },
    status: 'Desain'
  }
];

export const WORKFLOW_STAGES = [
  'Order Masuk',
  'Desain',
  'ACC Customer',
  'Printing',
  'Cutting',
  'Jahit',
  'QC',
  'Packing',
  'Pengiriman',
  'Selesai'
] as const;
