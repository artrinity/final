export type ProductType = 'Jersey' | 'Kaos' | 'Polo' | 'Hoodie' | 'Jaket';
export type OrderStatus = 'Order Masuk' | 'Desain' | 'ACC Customer' | 'Printing' | 'Cutting' | 'Jahit' | 'QC' | 'Packing' | 'Pengiriman' | 'Selesai';
export type SizeMode = 'rekap' | 'detail';

export interface HPP {
  kain: {
    meter: number;
    hargaPerMeter: number;
  };
  sublim: {
    meter: number;
    hargaPerMeter: number;
  };
  jahit: {
    hargaPerPcs: number;
  };
}

export interface SizeRekap {
  [key: string]: number;
  XS: number;
  S: number;
  M: number;
  L: number;
  XL: number;
  XXL: number;
}

export interface SizeDetail {
  id: string;
  nama: string;
  size: string;
  nomor: string;
  namaJersey: string;
}

export interface Order {
  id: string;
  noOrder: string;
  date: string;
  deadline: string;
  // Customer
  customerName: string;
  instansi: string;
  phone: string;
  address: string;
  // Product
  productType: ProductType;
  qty: number;
  price: number;
  dp: number;
  totalOrder: number;
  // Details
  sizeMode: SizeMode;
  sizeRekap: SizeRekap;
  sizeDetails: SizeDetail[];
  mockupFront: string | null;
  mockupBack: string | null;
  hpp: HPP;
  status: OrderStatus;
}
