import { INITIAL_DATA } from '../data/initialData';
import { AppData, ComponentChangeRecord, FieldWorkSheet, FuelLog, MaintenanceRecord, PartsSheet, RepairRecord, ScheduledService, Vehicle } from '../types';

const STORAGE_KEY = 'control_mantenimiento_myg_data_v1';
const AUTH_KEY = 'control_mantenimiento_myg_auth_v1';
const BROADCAST_CHANNEL_NAME = 'myg_maintenance_sync_channel';

let syncChannel: BroadcastChannel | null = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    syncChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
  }
} catch {
  // Graceful fallback if not supported
}

export function loadAppData(): AppData {
  return StorageService.loadData();
}

export function saveAppData(data: AppData): void {
  StorageService.saveData(data);
}

export function generateSQLiteSQL(data: AppData): string {
  return StorageService.generateSQLiteSQL(data);
}

export function resetToInitialData(): AppData {
  return StorageService.resetToDefault();
}

export const StorageService = {
  loadData(): AppData {
    try {
      const serialized = localStorage.getItem(STORAGE_KEY);
      if (!serialized) {
        this.saveData(INITIAL_DATA);
        return INITIAL_DATA;
      }
      const parsed = JSON.parse(serialized) as AppData;
      // Ensure all arrays exist
      return {
        vehicles: parsed.vehicles || [],
        repairs: parsed.repairs || [],
        componentChanges: parsed.componentChanges || [],
        maintenances: parsed.maintenances || [],
        scheduledServices: parsed.scheduledServices || [],
        fuelLogs: parsed.fuelLogs || [],
        partsSheets: parsed.partsSheets || [],
        fieldWorkSheets: parsed.fieldWorkSheets || [],
        lastSync: parsed.lastSync || new Date().toISOString(),
      };
    } catch (e) {
      console.error('Error loading data from localStorage, resetting to initial', e);
      return INITIAL_DATA;
    }
  },

  saveData(data: AppData): void {
    try {
      const dataToSave: AppData = {
        ...data,
        lastSync: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      if (syncChannel) {
        syncChannel.postMessage({ type: 'DATA_UPDATED', timestamp: Date.now() });
      }
    } catch (e) {
      console.error('Error saving data to localStorage', e);
    }
  },

  onSyncUpdate(callback: () => void): () => void {
    if (!syncChannel) return () => {};
    const handler = (event: MessageEvent) => {
      if (event.data?.type === 'DATA_UPDATED') {
        callback();
      }
    };
    syncChannel.addEventListener('message', handler);
    return () => {
      syncChannel?.removeEventListener('message', handler);
    };
  },

  exportJSON(data: AppData): void {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement('a');
    const filename = `MYG_Mantenimiento_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  },

  async importJSON(file: File): Promise<AppData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const parsed = JSON.parse(content) as AppData;
          if (!parsed.vehicles || !Array.isArray(parsed.vehicles)) {
            throw new Error('El archivo no contiene un formato de respaldo válido de MYG.');
          }
          this.saveData(parsed);
          resolve(parsed);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Error al leer el archivo.'));
      reader.readAsText(file);
    });
  },

  generateSQLiteSQL(data: AppData): string {
    let sql = `-- =========================================================================\n`;
    sql += `-- Control de Mantenimiento MYG - Respaldo y Esquema SQLite Nativo Android\n`;
    sql += `-- Fecha de generación: ${new Date().toISOString()}\n`;
    sql += `-- Compatible con Room Database / SQLite en Kotlin Jetpack Compose\n`;
    sql += `-- =========================================================================\n\n`;

    sql += `PRAGMA foreign_keys = ON;\n\n`;

    // 1. Vehicles table
    sql += `CREATE TABLE IF NOT EXISTS vehicles (\n`;
    sql += `  plate TEXT PRIMARY KEY NOT NULL,\n`;
    sql += `  brand TEXT NOT NULL,\n`;
    sql += `  model TEXT NOT NULL,\n`;
    sql += `  year INTEGER NOT NULL,\n`;
    sql += `  currentKm INTEGER NOT NULL,\n`;
    sql += `  vehicleType TEXT NOT NULL,\n`;
    sql += `  color TEXT,\n`;
    sql += `  engineNumber TEXT,\n`;
    sql += `  vin TEXT,\n`;
    sql += `  driverAssigned TEXT,\n`;
    sql += `  status TEXT NOT NULL,\n`;
    sql += `  notes TEXT,\n`;
    sql += `  createdAt TEXT NOT NULL,\n`;
    sql += `  updatedAt TEXT NOT NULL\n`;
    sql += `);\n\n`;

    // 2. Repairs table
    sql += `CREATE TABLE IF NOT EXISTS repairs (\n`;
    sql += `  id TEXT PRIMARY KEY NOT NULL,\n`;
    sql += `  plate TEXT NOT NULL,\n`;
    sql += `  date TEXT NOT NULL,\n`;
    sql += `  description TEXT NOT NULL,\n`;
    sql += `  workshop TEXT NOT NULL,\n`;
    sql += `  costQ REAL NOT NULL,\n`;
    sql += `  odometerKm INTEGER NOT NULL,\n`;
    sql += `  mechanicNotes TEXT,\n`;
    sql += `  status TEXT NOT NULL,\n`;
    sql += `  FOREIGN KEY (plate) REFERENCES vehicles(plate) ON DELETE CASCADE\n`;
    sql += `);\n\n`;

    // 3. Component changes table
    sql += `CREATE TABLE IF NOT EXISTS component_changes (\n`;
    sql += `  id TEXT PRIMARY KEY NOT NULL,\n`;
    sql += `  plate TEXT NOT NULL,\n`;
    sql += `  date TEXT NOT NULL,\n`;
    sql += `  category TEXT NOT NULL,\n`;
    sql += `  brandPart TEXT,\n`;
    sql += `  details TEXT NOT NULL,\n`;
    sql += `  costQ REAL NOT NULL,\n`;
    sql += `  odometerKm INTEGER NOT NULL,\n`;
    sql += `  nextChangeKm INTEGER,\n`;
    sql += `  nextChangeDate TEXT,\n`;
    sql += `  FOREIGN KEY (plate) REFERENCES vehicles(plate) ON DELETE CASCADE\n`;
    sql += `);\n\n`;

    // 4. Maintenances table
    sql += `CREATE TABLE IF NOT EXISTS maintenances (\n`;
    sql += `  id TEXT PRIMARY KEY NOT NULL,\n`;
    sql += `  plate TEXT NOT NULL,\n`;
    sql += `  date TEXT NOT NULL,\n`;
    sql += `  type TEXT NOT NULL,\n`;
    sql += `  title TEXT NOT NULL,\n`;
    sql += `  description TEXT NOT NULL,\n`;
    sql += `  workshop TEXT NOT NULL,\n`;
    sql += `  costQ REAL NOT NULL,\n`;
    sql += `  odometerKm INTEGER NOT NULL,\n`;
    sql += `  technicianName TEXT,\n`;
    sql += `  workOrderNumber TEXT,\n`;
    sql += `  FOREIGN KEY (plate) REFERENCES vehicles(plate) ON DELETE CASCADE\n`;
    sql += `);\n\n`;

    // 5. Scheduled services table
    sql += `CREATE TABLE IF NOT EXISTS scheduled_services (\n`;
    sql += `  id TEXT PRIMARY KEY NOT NULL,\n`;
    sql += `  plate TEXT NOT NULL,\n`;
    sql += `  serviceName TEXT NOT NULL,\n`;
    sql += `  category TEXT NOT NULL,\n`;
    sql += `  dueDate TEXT NOT NULL,\n`;
    sql += `  targetKm INTEGER NOT NULL,\n`;
    sql += `  estimatedCostQ REAL,\n`;
    sql += `  notes TEXT,\n`;
    sql += `  isCompleted INTEGER NOT NULL DEFAULT 0,\n`;
    sql += `  completedDate TEXT,\n`;
    sql += `  FOREIGN KEY (plate) REFERENCES vehicles(plate) ON DELETE CASCADE\n`;
    sql += `);\n\n`;

    // 6. Fuel logs table
    sql += `CREATE TABLE IF NOT EXISTS fuel_logs (\n`;
    sql += `  id TEXT PRIMARY KEY NOT NULL,\n`;
    sql += `  plate TEXT NOT NULL,\n`;
    sql += `  date TEXT NOT NULL,\n`;
    sql += `  weekNumber INTEGER NOT NULL,\n`;
    sql += `  year INTEGER NOT NULL,\n`;
    sql += `  amountQ REAL NOT NULL,\n`;
    sql += `  gallons REAL,\n`;
    sql += `  odometerKm INTEGER NOT NULL,\n`;
    sql += `  gasStation TEXT,\n`;
    sql += `  invoiceNumber TEXT,\n`;
    sql += `  FOREIGN KEY (plate) REFERENCES vehicles(plate) ON DELETE CASCADE\n`;
    sql += `);\n\n`;

    // 7. Parts sheets
    sql += `CREATE TABLE IF NOT EXISTS parts_sheets (\n`;
    sql += `  id TEXT PRIMARY KEY NOT NULL,\n`;
    sql += `  sheetNumber TEXT NOT NULL,\n`;
    sql += `  plate TEXT NOT NULL,\n`;
    sql += `  title TEXT NOT NULL,\n`;
    sql += `  date TEXT NOT NULL,\n`;
    sql += `  provider TEXT,\n`;
    sql += `  notes TEXT,\n`;
    sql += `  totalCostQ REAL NOT NULL,\n`;
    sql += `  createdAt TEXT NOT NULL,\n`;
    sql += `  FOREIGN KEY (plate) REFERENCES vehicles(plate) ON DELETE CASCADE\n`;
    sql += `);\n\n`;

    // 8. Field work sheets
    sql += `CREATE TABLE IF NOT EXISTS field_work_sheets (\n`;
    sql += `  id TEXT PRIMARY KEY NOT NULL,\n`;
    sql += `  sheetNumber TEXT NOT NULL,\n`;
    sql += `  plate TEXT NOT NULL,\n`;
    sql += `  driverName TEXT NOT NULL,\n`;
    sql += `  technicianName TEXT NOT NULL,\n`;
    sql += `  maintenanceType TEXT NOT NULL,\n`;
    sql += `  date TEXT NOT NULL,\n`;
    sql += `  odometerKm INTEGER NOT NULL,\n`;
    sql += `  location TEXT NOT NULL,\n`;
    sql += `  workDone TEXT NOT NULL,\n`;
    sql += `  partsUsed TEXT,\n`;
    sql += `  totalCostQ REAL NOT NULL,\n`;
    sql += `  driverSignatureUrl TEXT,\n`;
    sql += `  technicianSignatureUrl TEXT,\n`;
    sql += `  createdAt TEXT NOT NULL,\n`;
    sql += `  FOREIGN KEY (plate) REFERENCES vehicles(plate) ON DELETE CASCADE\n`;
    sql += `);\n\n`;

    // Populate data
    sql += `-- INSERT DATA --\n`;
    data.vehicles.forEach((v) => {
      sql += `INSERT OR REPLACE INTO vehicles VALUES (${escapeSql(v.plate)}, ${escapeSql(v.brand)}, ${escapeSql(v.model)}, ${v.year}, ${v.currentKm}, ${escapeSql(v.vehicleType)}, ${escapeSql(v.color)}, ${escapeSql(v.engineNumber)}, ${escapeSql(v.vin)}, ${escapeSql(v.driverAssigned)}, ${escapeSql(v.status)}, ${escapeSql(v.notes)}, ${escapeSql(v.createdAt)}, ${escapeSql(v.updatedAt)});\n`;
    });

    data.repairs.forEach((r) => {
      sql += `INSERT OR REPLACE INTO repairs VALUES (${escapeSql(r.id)}, ${escapeSql(r.plate)}, ${escapeSql(r.date)}, ${escapeSql(r.description)}, ${escapeSql(r.workshop)}, ${r.costQ}, ${r.odometerKm}, ${escapeSql(r.mechanicNotes)}, ${escapeSql(r.status)});\n`;
    });

    data.componentChanges.forEach((c) => {
      sql += `INSERT OR REPLACE INTO component_changes VALUES (${escapeSql(c.id)}, ${escapeSql(c.plate)}, ${escapeSql(c.date)}, ${escapeSql(c.category)}, ${escapeSql(c.brandPart)}, ${escapeSql(c.details)}, ${c.costQ}, ${c.odometerKm}, ${c.nextChangeKm || 'NULL'}, ${escapeSql(c.nextChangeDate)});\n`;
    });

    data.maintenances.forEach((m) => {
      sql += `INSERT OR REPLACE INTO maintenances VALUES (${escapeSql(m.id)}, ${escapeSql(m.plate)}, ${escapeSql(m.date)}, ${escapeSql(m.type)}, ${escapeSql(m.title)}, ${escapeSql(m.description)}, ${escapeSql(m.workshop)}, ${m.costQ}, ${m.odometerKm}, ${escapeSql(m.technicianName)}, ${escapeSql(m.workOrderNumber)});\n`;
    });

    data.scheduledServices.forEach((s) => {
      sql += `INSERT OR REPLACE INTO scheduled_services VALUES (${escapeSql(s.id)}, ${escapeSql(s.plate)}, ${escapeSql(s.serviceName)}, ${escapeSql(s.category)}, ${escapeSql(s.dueDate)}, ${s.targetKm}, ${s.estimatedCostQ || 0}, ${escapeSql(s.notes)}, ${s.isCompleted ? 1 : 0}, ${escapeSql(s.completedDate)});\n`;
    });

    data.fuelLogs.forEach((f) => {
      sql += `INSERT OR REPLACE INTO fuel_logs VALUES (${escapeSql(f.id)}, ${escapeSql(f.plate)}, ${escapeSql(f.date)}, ${f.weekNumber}, ${f.year}, ${f.amountQ}, ${f.gallons || 'NULL'}, ${f.odometerKm}, ${escapeSql(f.gasStation)}, ${escapeSql(f.invoiceNumber)});\n`;
    });

    data.fieldWorkSheets.forEach((fw) => {
      sql += `INSERT OR REPLACE INTO field_work_sheets VALUES (${escapeSql(fw.id)}, ${escapeSql(fw.sheetNumber)}, ${escapeSql(fw.plate)}, ${escapeSql(fw.driverName)}, ${escapeSql(fw.technicianName)}, ${escapeSql(fw.maintenanceType)}, ${escapeSql(fw.date)}, ${fw.odometerKm}, ${escapeSql(fw.location)}, ${escapeSql(fw.workDone)}, ${escapeSql(fw.partsUsed)}, ${fw.totalCostQ}, ${escapeSql(fw.driverSignatureUrl)}, ${escapeSql(fw.technicianSignatureUrl)}, ${escapeSql(fw.createdAt)});\n`;
    });

    return sql;
  },

  downloadSQLiteScript(data: AppData): void {
    const sql = this.generateSQLiteSQL(data);
    const blob = new Blob([sql], { type: 'application/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `control_mantenimiento_myg_database_${new Date().toISOString().slice(0, 10)}.sql`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  resetToDefault(): AppData {
    this.saveData(INITIAL_DATA);
    return INITIAL_DATA;
  },

  // Auth management (Password: myg2026)
  isAuthenticated(): boolean {
    try {
      return localStorage.getItem(AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  },

  setAuthenticated(status: boolean): void {
    try {
      if (status) {
        localStorage.setItem(AUTH_KEY, 'true');
      } else {
        localStorage.removeItem(AUTH_KEY);
      }
    } catch (e) {
      console.error(e);
    }
  },
};

function escapeSql(value: any): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? '1' : '0';
  const str = String(value).replace(/'/g, "''");
  return `'${str}'`;
}
