import React, { useState, useEffect } from 'react';
import { AppData, Vehicle, RepairRecord, ComponentChangeRecord, MaintenanceRecord, ScheduledService, FuelLog, PartsSheet, FieldWorkSheet } from './types';
import { loadAppData, saveAppData, generateSQLiteSQL, resetToInitialData } from './services/storage';
import { LockScreen } from './components/LockScreen';
import { Navbar, ActiveTab } from './components/Navbar';
import { DashboardView } from './views/DashboardView';
import { VehiclesView } from './views/VehiclesView';
import { VehicleDetailView } from './views/VehicleDetailView';
import { CalendarView } from './views/CalendarView';
import { FuelView } from './views/FuelView';
import { PartsSheetView } from './views/PartsSheetView';
import { FieldWorkView } from './views/FieldWorkView';
import { ReportsView } from './views/ReportsView';
import { Database, Download, RefreshCw, CheckCircle2, ShieldCheck, ArrowLeft, Truck } from 'lucide-react';
import { calculateFleetAlertSummary } from './utils/alertUtils';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('myg_auth') === 'true';
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedPlate, setSelectedPlate] = useState<string | null>(null);
  const [isQuickAddVehicleOpen, setIsQuickAddVehicleOpen] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<string>('');

  // Persist data whenever state changes
  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // Authentication Handlers
  const handleUnlock = () => {
    setIsAuthenticated(true);
    sessionStorage.setItem('myg_auth', 'true');
  };

  const handleLock = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('myg_auth');
  };

  // Vehicle Selection Handler (opens subfolder / dossier)
  const handleSelectVehicle = (plate: string) => {
    setSelectedPlate(plate);
    setActiveTab('vehicle-detail');
  };

  // CRUD for Vehicles
  const handleSaveVehicle = (vehicle: Vehicle) => {
    setData((prev) => {
      const exists = prev.vehicles.some((v) => v.plate === vehicle.plate);
      let updatedVehicles: Vehicle[];
      if (exists) {
        updatedVehicles = prev.vehicles.map((v) => (v.plate === vehicle.plate ? vehicle : v));
      } else {
        updatedVehicles = [vehicle, ...prev.vehicles];
      }
      return { ...prev, vehicles: updatedVehicles };
    });
    setIsQuickAddVehicleOpen(false);
  };

  const handleDeleteVehicle = (plate: string) => {
    if (!confirm(`¿Está seguro de eliminar el vehículo con placa ${plate} y todo su historial?`)) {
      return;
    }
    setData((prev) => ({
      ...prev,
      vehicles: prev.vehicles.filter((v) => v.plate !== plate),
      repairs: prev.repairs.filter((r) => r.plate !== plate),
      componentChanges: prev.componentChanges.filter((c) => c.plate !== plate),
      maintenances: prev.maintenances.filter((m) => m.plate !== plate),
      scheduledServices: prev.scheduledServices.filter((s) => s.plate !== plate),
      fuelLogs: prev.fuelLogs.filter((f) => f.plate !== plate),
      partsSheets: prev.partsSheets.filter((p) => p.plate !== plate),
      fieldWorkSheets: prev.fieldWorkSheets.filter((fw) => fw.plate !== plate),
    }));

    if (selectedPlate === plate) {
      setSelectedPlate(null);
      setActiveTab('vehicles');
    }
  };

  // CRUD for Repairs
  const handleAddRepair = (repair: RepairRecord) => {
    setData((prev) => ({
      ...prev,
      repairs: [repair, ...prev.repairs],
      vehicles: prev.vehicles.map((v) =>
        v.plate === repair.plate && repair.odometerKm > v.currentKm
          ? { ...v, currentKm: repair.odometerKm }
          : v
      ),
    }));
  };

  const handleDeleteRepair = (id: string) => {
    setData((prev) => ({
      ...prev,
      repairs: prev.repairs.filter((r) => r.id !== id),
    }));
  };

  // CRUD for Changes
  const handleAddChange = (change: ComponentChangeRecord) => {
    setData((prev) => ({
      ...prev,
      componentChanges: [change, ...prev.componentChanges],
      vehicles: prev.vehicles.map((v) =>
        v.plate === change.plate && change.odometerKm > v.currentKm
          ? { ...v, currentKm: change.odometerKm }
          : v
      ),
    }));
  };

  const handleDeleteChange = (id: string) => {
    setData((prev) => ({
      ...prev,
      componentChanges: prev.componentChanges.filter((c) => c.id !== id),
    }));
  };

  // CRUD for Maintenances
  const handleAddMaintenance = (maintenance: MaintenanceRecord) => {
    setData((prev) => ({
      ...prev,
      maintenances: [maintenance, ...prev.maintenances],
      vehicles: prev.vehicles.map((v) =>
        v.plate === maintenance.plate && maintenance.odometerKm > v.currentKm
          ? { ...v, currentKm: maintenance.odometerKm }
          : v
      ),
    }));
  };

  const handleDeleteMaintenance = (id: string) => {
    setData((prev) => ({
      ...prev,
      maintenances: prev.maintenances.filter((m) => m.id !== id),
    }));
  };

  // CRUD for Scheduled Services
  const handleAddScheduledService = (service: ScheduledService) => {
    setData((prev) => ({
      ...prev,
      scheduledServices: [service, ...prev.scheduledServices],
    }));
  };

  const handleToggleCompleteService = (serviceId: string) => {
    setData((prev) => ({
      ...prev,
      scheduledServices: prev.scheduledServices.map((s) => {
        if (s.id === serviceId) {
          const isNowCompleted = !s.isCompleted;
          return {
            ...s,
            isCompleted: isNowCompleted,
            completedDate: isNowCompleted ? new Date().toISOString().slice(0, 10) : undefined,
          };
        }
        return s;
      }),
    }));
  };

  const handleDeleteScheduledService = (id: string) => {
    setData((prev) => ({
      ...prev,
      scheduledServices: prev.scheduledServices.filter((s) => s.id !== id),
    }));
  };

  // CRUD for Fuel Logs
  const handleAddFuelLog = (fuelLog: FuelLog) => {
    setData((prev) => ({
      ...prev,
      fuelLogs: [fuelLog, ...prev.fuelLogs],
      vehicles: prev.vehicles.map((v) =>
        v.plate === fuelLog.plate && fuelLog.odometerKm > v.currentKm
          ? { ...v, currentKm: fuelLog.odometerKm }
          : v
      ),
    }));
  };

  const handleDeleteFuelLog = (id: string) => {
    setData((prev) => ({
      ...prev,
      fuelLogs: prev.fuelLogs.filter((f) => f.id !== id),
    }));
  };

  // CRUD for Parts Sheets
  const handleSavePartsSheet = (sheet: PartsSheet) => {
    setData((prev) => ({
      ...prev,
      partsSheets: [sheet, ...prev.partsSheets.filter((p) => p.id !== sheet.id)],
    }));
  };

  const handleDeletePartsSheet = (id: string) => {
    setData((prev) => ({
      ...prev,
      partsSheets: prev.partsSheets.filter((p) => p.id !== id),
    }));
  };

  // CRUD for Field Work Sheets
  const handleSaveFieldWorkSheet = (sheet: FieldWorkSheet) => {
    setData((prev) => ({
      ...prev,
      fieldWorkSheets: [sheet, ...prev.fieldWorkSheets.filter((fw) => fw.id !== sheet.id)],
      vehicles: prev.vehicles.map((v) =>
        v.plate === sheet.plate && sheet.odometerKm > v.currentKm
          ? { ...v, currentKm: sheet.odometerKm }
          : v
      ),
    }));
  };

  const handleDeleteFieldWorkSheet = (id: string) => {
    setData((prev) => ({
      ...prev,
      fieldWorkSheets: prev.fieldWorkSheets.filter((fw) => fw.id !== id),
    }));
  };

  // Reset to demo seed
  const handleResetData = () => {
    if (confirm('¿Restablecer los datos a los valores de demostración iniciales?')) {
      const reset = resetToInitialData();
      setData(reset);
      setSyncStatus('Base de datos restablecida a los valores iniciales.');
      setTimeout(() => setSyncStatus(''), 4000);
    }
  };

  // If not authenticated, render security lock screen with password: myg2026
  if (!isAuthenticated) {
    return <LockScreen onUnlock={handleUnlock} />;
  }

  const selectedVehicleObj = selectedPlate
    ? data.vehicles.find((v) => v.plate === selectedPlate)
    : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-red-500 selection:text-white">
      {/* Top Main Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'vehicle-detail') {
            setSelectedPlate(null);
          }
        }}
        onLock={handleLock}
        data={data}
        onSelectVehicle={handleSelectVehicle}
        onQuickAddVehicle={() => {
          setActiveTab('vehicles');
          setIsQuickAddVehicleOpen(true);
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Tab 1: Dashboard */}
        {activeTab === 'dashboard' && (
          <DashboardView
            data={data}
            onSelectVehicle={handleSelectVehicle}
            onNavigate={(tab) => setActiveTab(tab as ActiveTab)}
            onToggleCompleteService={handleToggleCompleteService}
          />
        )}

        {/* Tab 2: Vehicles List */}
        {activeTab === 'vehicles' && (
          <VehiclesView
            data={data}
            onSelectVehicle={handleSelectVehicle}
            onSaveVehicle={handleSaveVehicle}
            onDeleteVehicle={handleDeleteVehicle}
            openCreateModalInitial={isQuickAddVehicleOpen}
          />
        )}

        {/* Tab 3: Vehicle Dossier / Subfolder Detail */}
        {activeTab === 'vehicle-detail' && (
          <div>
            {/* Back Button to Vehicle List */}
            <div className="mb-4 flex items-center justify-between">
              <button
                onClick={() => {
                  setSelectedPlate(null);
                  setActiveTab('vehicles');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-red-500" />
                <span>Volver al Catálogo de Vehículos</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Ficha Técnica Activa:</span>
                <span className="font-mono font-black text-white bg-red-600 px-2.5 py-0.5 rounded text-xs">
                  {selectedPlate}
                </span>
              </div>
            </div>

            {selectedVehicleObj ? (
              <VehicleDetailView
                vehicle={selectedVehicleObj}
                data={data}
                onSaveVehicle={handleSaveVehicle}
                onAddRepair={handleAddRepair}
                onDeleteRepair={handleDeleteRepair}
                onAddChange={handleAddChange}
                onDeleteChange={handleDeleteChange}
                onAddMaintenance={handleAddMaintenance}
                onDeleteMaintenance={handleDeleteMaintenance}
                onAddScheduledService={handleAddScheduledService}
                onToggleCompleteService={handleToggleCompleteService}
                onDeleteScheduledService={handleDeleteScheduledService}
                onAddFuelLog={handleAddFuelLog}
                onDeleteFuelLog={handleDeleteFuelLog}
              />
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
                <p className="text-sm text-slate-400">No se encontró el vehículo seleccionado.</p>
                <button
                  onClick={() => setActiveTab('vehicles')}
                  className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold"
                >
                  Ir al Catálogo de Vehículos
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Calendar */}
        {activeTab === 'calendar' && (
          <CalendarView
            data={data}
            onSelectVehicle={handleSelectVehicle}
            onToggleCompleteService={handleToggleCompleteService}
          />
        )}

        {/* Tab 5: Fuel */}
        {activeTab === 'fuel' && (
          <FuelView
            data={data}
            onAddFuelLog={handleAddFuelLog}
            onDeleteFuelLog={handleDeleteFuelLog}
            onSelectVehicle={handleSelectVehicle}
          />
        )}

        {/* Tab 6: Parts Sheet */}
        {activeTab === 'parts' && (
          <PartsSheetView
            data={data}
            onSavePartsSheet={handleSavePartsSheet}
            onDeletePartsSheet={handleDeletePartsSheet}
            onSelectVehicle={handleSelectVehicle}
          />
        )}

        {/* Tab 7: Field Work */}
        {activeTab === 'field-work' && (
          <FieldWorkView
            data={data}
            onSaveFieldWorkSheet={handleSaveFieldWorkSheet}
            onDeleteFieldWorkSheet={handleDeleteFieldWorkSheet}
            onSelectVehicle={handleSelectVehicle}
          />
        )}

        {/* Tab 8: Reports */}
        {activeTab === 'reports' && (
          <ReportsView data={data} onSelectVehicle={handleSelectVehicle} />
        )}

        {/* Tab 9: Synchronization / SQLite Hub */}
        {activeTab === 'sync' && (
          <div className="space-y-6" id="sync-view-root">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                  <Database className="w-6 h-6 text-emerald-400" />
                  Sincronización Local y Base de Datos SQLite
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Persistencia local en el dispositivo, generación de scripts SQL y respaldos seguros.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetData}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-rose-400 border border-rose-900/50 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Restablecer Datos Demo</span>
                </button>
              </div>
            </div>

            {syncStatus && (
              <div className="p-3 bg-emerald-950 border border-emerald-800 rounded-xl text-emerald-300 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{syncStatus}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <ShieldCheck className="w-5 h-5" />
                  <span>Almacenamiento Local Activo (Offline First)</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Todos los registros de vehículos, reparaciones, consumos de combustible, órdenes de campo y firmas táctiles se guardan de forma instantánea y persistente en el almacenamiento local del dispositivo.
                </p>
                <div className="text-xs text-slate-400 space-y-1 font-mono bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div>Vehículos registrados: {data.vehicles.length}</div>
                  <div>Servicios programados: {data.scheduledServices.length}</div>
                  <div>Registros de mantenimiento: {data.maintenances.length}</div>
                  <div>Cargas de combustible: {data.fuelLogs.length}</div>
                  <div>Hojas de campo con firmas: {data.fieldWorkSheets.length}</div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <Download className="w-5 h-5 text-red-500" />
                  <span>Exportación de Script SQLite (.SQL)</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Descargue el dump completo en formato compatible con bases de datos SQLite y Android Room Database para importar en cualquier momento.
                </p>
                <button
                  onClick={() => {
                    const sql = generateSQLiteSQL(data);
                    const blob = new Blob([sql], { type: 'text/sql' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `MYG_SQLite_Dump_${new Date().toISOString().slice(0, 10)}.sql`;
                    a.click();
                  }}
                  className="w-full py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-xl text-xs shadow-lg shadow-red-900/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Archivo SQL SQLite</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full bg-slate-900/80 border-t border-slate-800/80 py-4 px-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Control de Mantenimiento MYG © 2026 — Sistema de Gestión Vehicular</span>
          <span className="text-[11px] text-slate-400">
            Contraseña de acceso seguro: <strong className="text-slate-300 font-mono">myg2026</strong>
          </span>
        </div>
      </footer>
    </div>
  );
}
