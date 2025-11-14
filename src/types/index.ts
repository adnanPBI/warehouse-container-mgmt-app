export type TransactionType = 'Import' | 'Export' | 'Delivery';

export interface PackageCount {
  type: 'Crates' | 'Pallets' | 'Coils' | 'Reels' | 'Bundles' | 'Cartons' | 'Car' | 'Bike' | 'Boat' | 'Other';
  quantity: number;
}

export interface MaterialSupplied {
  pallets: number;
  shrinkWrap: number;
  airBags: number;
  dunnage: number;
}

export interface ContainerData {
  id: string;
  containerNumber: string;
  transactionType: TransactionType;
  pieceCount: PackageCount[];
  materialsSupplied: MaterialSupplied;
  discrepancies: string;
  doorNumber: string;
  images: ImageData[];
  createdAt: string;
  finishedAt?: string;
  boxShareableLink?: string;
}

export interface ImageData {
  id: string;
  uri: string;
  rotation: number;
  timestamp: string;
}

export interface SheetRow {
  containerNumber: string;
  transactionType: string;
  doorNumber: string;
  pieceCount: string;
  materials: string;
  discrepancies: string;
  date: string;
  status: string;
  boxLink: string;
}
