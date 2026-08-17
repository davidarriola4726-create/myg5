export type AlertStatus = 'green' | 'yellow' | 'red';

export interface Vehicle {
  plate: string; // Unique primary key
  brand: string;
  model: string;
  year: number;
  currentKm: number;
  vehicleType: 'Cabezal' | 'Camión' | 'Pickup' | 'Sedán' | 'Van' | 'Motocicleta' | 'Otro';
  color?: string;
  engineNumber?: string;
  vin?: string;
  driverAssigned?: string;
  status: 'Activo' | 'En Taller' | 'Inactivo';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RepairRecord {
  id: string;
  plate: string;
  date: string;
  description: string;
  workshop: string;
  costQ: number;
  odometerKm: number;
  mechanicNotes?: string;
  status: 'Completado' | 'En Proceso' | 'Garantía';
}

export type ChangeCategory =
  | 'Aceite de Motor'
  | 'Aceite de Transmisión'
  | 'Filtro de Aceite'
  | 'Filtro de Aire'
  | 'Filtro de Combustible'
  | 'Filtro de Cabina'
  | 'Neumáticos / Llantas'
  | 'Frenos (Pastillas/Discos)'
  | 'Batería'
  | 'Líquido de Frenos'
  | 'Refrigerante'
  | 'Bujías'
  | 'Fajas / Correas'
  | 'Amortiguadores'
  | 'Otro';

export interface ComponentChangeRecord {
  id: string;
  plate: string;
  date: string;
  category: ChangeCategory;
  brandPart?: string;
  details: string;
  costQ: number;
  odometerKm: number;
  nextChangeKm?: number;
  nextChangeDate?: string;
}

export type MaintenanceType = 'Preventivo' | 'Correctivo' | 'Predictivo' | 'Overhaul';

export interface MaintenanceRecord {
  id: string;
  plate: string;
  date: string;
  type: MaintenanceType;
  title: string;
  description: string;
  workshop: string;
  costQ: number;
  odometerKm: number;
  technicianName?: string;
  workOrderNumber?: string;
}

export interface ScheduledService {
  id: string;
  plate: string;
  serviceName: string;
  category: ChangeCategory | 'Revisión General' | 'Alineación y Balanceo' | 'Inspección Rutinaria';
  dueDate: string; // YYYY-MM-DD
  targetKm: number;
  estimatedCostQ?: number;
  notes?: string;
  isCompleted: boolean;
  completedDate?: string;
}

export interface FuelLog {
  id: string;
  plate: string;
  date: string; // YYYY-MM-DD
  weekNumber: number; // 1-53
  year: number;
  amountQ: number; // Cost in Quetzales
  gallons?: number;
  odometerKm: number;
  gasStation?: string;
  invoiceNumber?: string;
}

export interface PartItem {
  id: string;
  name: string;
  quantity: number;
  unitPriceQ: number;
  subtotalQ: number;
}

export interface PartsSheet {
  id: string;
  plate: string;
  sheetNumber: string;
  title: string;
  date: string;
  items: PartItem[];
  totalCostQ: number;
  provider?: string;
  notes?: string;
  createdAt: string;
}

export interface FieldWorkSheet {
  id: string;
  sheetNumber: string;
  plate: string;
  driverName: string;
  technicianName: string;
  maintenanceType: MaintenanceType | 'Emergencia en Ruta' | 'Servicio Rápido';
  date: string;
  odometerKm: number;
  location: string;
  workDone: string;
  partsUsed?: string;
  totalCostQ: number;
  driverSignatureUrl?: string; // base64 data url from touch canvas
  technicianSignatureUrl?: string; // base64 data url from touch canvas
  createdAt: string;
}

export interface AppData {
  vehicles: Vehicle[];
  repairs: RepairRecord[];
  componentChanges: ComponentChangeRecord[];
  maintenances: MaintenanceRecord[];
  scheduledServices: ScheduledService[];
  fuelLogs: FuelLog[];
  partsSheets: PartsSheet[];
  fieldWorkSheets: FieldWorkSheet[];
  lastSync?: string;
}

export interface CalculatedAlert {
  status: AlertStatus;
  daysRemaining: number;
  kmRemaining: number;
  isDateDue: boolean;
  isKmDue: boolean;
  label: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}
