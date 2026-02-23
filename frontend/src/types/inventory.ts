export interface Medicine {
  id: number;
  name: string;
  genericName: string;
  category: 'antibiotic' | 'anti_inflammatory' | 'vaccine' | 'supplement' | 'parasite' | 'other';
  categoryLabel: string;
  specification: string;
  manufacturer: string;
  stock: number;
  minStock: number;
  unit: string;
  price: number;
  expiryDate: string;
  batchNumber: string;
  location: string;
  status: 'normal' | 'low' | 'out' | 'expired';
  statusLabel: string;
  notes?: string;
}

export interface InventoryTransaction {
  id: number;
  medicineId: number;
  medicineName: string;
  type: 'in' | 'out';
  typeLabel: string;
  quantity: number;
  unit: string;
  reason: string;
  operator: string;
  createdAt: string;
  relatedRecordId?: number;
}

export interface InventoryAlert {
  id: number;
  type: 'low_stock' | 'expiry' | 'out_of_stock';
  typeLabel: string;
  medicineId: number;
  medicineName: string;
  message: string;
  severity: 'high' | 'medium' | 'low';
  createdAt: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface InventoryStats {
  totalMedicines: number;
  totalStock: number;
  lowStockCount: number;
  expiredCount: number;
  outOfStockCount: number;
  monthlyConsumption: number;
  monthlyPurchase: number;
}
