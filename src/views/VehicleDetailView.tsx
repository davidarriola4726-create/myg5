import React, { useState } from 'react';
import {
  ArrowLeft,
  Truck,
  Wrench,
  RotateCcw,
  Calendar,
  Fuel,
  FileSignature,
  Printer,
  FileDown,
  Plus,
  Trash2,
  Edit,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Gauge,
  User,
  Activity,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import {
  AppData,
  ComponentChangeRecord,
  FieldWorkSheet,
  FuelLog,
  MaintenanceRecord,
  PartsSheet,
  RepairRecord,
  ScheduledService,
  Vehicle,
} from '../types';
import { calculateServiceAlert, formatQuetzales } from '../utils/alertUtils';
import { AlertBadge } from '../components/AlertBadge';
import { exportVehicleDossierPDF } from '../utils/pdfGenerator';

interface VehicleDetailViewProps {
  plate: string;
  data: AppData;
  onBack: () => void;
  onUpdateVehicleKm: (plate: string, newKm: number) => void;
  onAddRepair: (repair: RepairRecord) => void;
  onDeleteRepair: (id: string) => void;
  onAddComponentChange: (change: ComponentChangeRecord) => void;
  onDeleteComponentChange: (id: string) => void;
  onAddMaintenance: (maintenance: MaintenanceRecord) => void;
  onDeleteMaintenance: (id: string) => void;
  onAddScheduledService: (service: ScheduledService) => void;
  onToggleServiceComplete: (id: string) => void;
  onDeleteScheduledService: (id: string) => void;
}

type TabKey =
  | 'overview'
  | 'repairs'
  | 'changes'
  | 'maintenances'
  | 'scheduled'
  | 'fuel'
  | 'field-sheets'
  | 'parts';

export const VehicleDetailView: React.FC<VehicleDetailViewProps> = ({
  plate,
  data,
  onBack,
  onUpdateVehicleKm,
  onAddRepair,
  onDeleteRepair,
  onAddComponentChange,
  onDeleteComponentChange,
  onAddMaintenance,
  onDeleteMaintenance,
  onAddScheduledService,
  onToggleServiceComplete,
  onDeleteScheduledService,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [isUpdatingKm, setIsUpdatingKm] = useState(false);
  const [kmInputValue, setKmInputValue] = useState<number>(0);

  // Modals state
  const [modalType, setModalType] = useState<
    'repair' | 'change' | 'maintenance' | 'scheduled' | null
  >(null);

  const vehicle = data.vehicles.find((v) => v.plate === plate);

  if (!vehicle) {
    return (
      <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl">
        <p className="text-white text-lg font-bold">Vehículo no encontrado ({plate})</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-bold"
        >
          Volver a la lista de vehículos
        </button>
      </div>
    );
  }

  // Filter specific records for this plate
  const vehicleRepairs = data.repairs.filter((r) => r.plate === plate);
  const vehicleChanges = data.componentChanges.filter((c) => c.plate === plate);
  const vehicleMaintenances = data.maintenances.filter((m) => m.plate === plate);
  const vehicleScheduled = data.scheduledServices.filter((s) => s.plate === plate);
  const vehicleFuel = data.fuelLogs.filter((f) => f.plate === plate);
  const vehicleFieldSheets = data.fieldWorkSheets.filter((f) => f.plate === plate);
  const vehiclePartsSheets = data.partsSheets.filter((p) => p.plate === plate);

  // Total investment calculations in Quetzales
  const totalRepairsQ = vehicleRepairs.reduce((s, r) => s + r.costQ, 0);
  const totalChangesQ = vehicleChanges.reduce((s, c) => s + c.costQ, 0);
  const totalMaintenanceQ = vehicleMaintenances.reduce((s, m) => s + m.costQ, 0);
  const totalFuelQ = vehicleFuel.reduce((s, f) => s + f.amountQ, 0);
  const grandTotalCostQ = totalRepairsQ + totalChangesQ + totalMaintenanceQ + totalFuelQ;

  const handleKmSave = () => {
    if (kmInputValue >= 0) {
      onUpdateVehicleKm(vehicle.plate, Number(kmInputValue));
      setIsUpdatingKm(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    exportVehicleDossierPDF(vehicle, data);
  };

  return (
    <div className="space-y-6" id={`vehicle-dossier-${plate}`}>
      {/* Top Header with Back Button and Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 sm:p-6 rounded-2xl shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors cursor-pointer"
            title="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xl sm:text-2xl font-black px-3 py-1 rounded-xl bg-red-600 text-white tracking-widest shadow-md">
                {vehicle.plate}
              </span>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                  vehicle.status === 'Activo'
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                    : vehicle.status === 'En Taller'
                    ? 'bg-amber-950/80 text-amber-400 border-amber-800'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {vehicle.status}
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-white mt-1">
              Ficha & Historial: {vehicle.brand} {vehicle.model} ({vehicle.year}) - {vehicle.vehicleType}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
          >
            <FileDown className="w-4 h-4 text-red-400" />
            <span>Descargar PDF</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-blue-400" />
            <span>Imprimir Ficha</span>
          </button>
        </div>
      </div>

      {/* Km Update Quick Bar & Essential Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Km Counter with Edit */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-red-400" />
              Kilometraje Actual
            </span>
            {!isUpdatingKm && (
              <button
                onClick={() => {
                  setKmInputValue(vehicle.currentKm);
                  setIsUpdatingKm(true);
                }}
                className="text-[11px] text-red-400 hover:text-red-300 underline font-medium"
              >
                Actualizar
              </button>
            )}
          </div>

          {isUpdatingKm ? (
            <div className="flex items-center gap-2 mt-1">
              <input
                type="number"
                value={kmInputValue}
                onChange={(e) => setKmInputValue(Number(e.target.value))}
                className="w-full bg-slate-950 border border-red-500 text-white rounded px-2 py-1 text-sm font-mono"
                autoFocus
              />
              <button
                onClick={handleKmSave}
                className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded hover:bg-red-500"
              >
                ✓
              </button>
              <button
                onClick={() => setIsUpdatingKm(false)}
                className="px-2 py-1 bg-slate-800 text-slate-300 text-xs rounded hover:bg-slate-700"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="text-2xl font-black font-mono text-white">
              {vehicle.currentKm.toLocaleString()} <span className="text-xs font-normal text-slate-400">km</span>
            </div>
          )}
        </div>

        {/* Chofer */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-blue-400" />
            Chofer Asignado
          </div>
          <div className="text-base font-bold text-white truncate">
            {vehicle.driverAssigned || 'Sin asignar'}
          </div>
          <div className="text-[11px] text-slate-400">Ruta / Área operativa</div>
        </div>

        {/* Gasto Total Invertido en Q */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            Inversión Total Acumulada
          </div>
          <div className="text-xl font-black text-emerald-400 font-mono">
            {formatQuetzales(grandTotalCostQ)}
          </div>
          <div className="text-[11px] text-slate-400">Mantenimientos + Combustible + Repuestos</div>
        </div>

        {/* Alertas de servicios */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Servicios Programados
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-bold text-white">{vehicleScheduled.length} registrados</span>
            {vehicleScheduled.some((s) => calculateServiceAlert(s, vehicle).status === 'red') && (
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" title="Tiene servicios vencidos" />
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {vehicleScheduled.filter((s) => !s.isCompleted).length} pendientes
          </div>
        </div>
      </div>

      {/* Subfolder Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
        {/* Navigation Bar inside Subfolder */}
        <div className="flex items-center gap-1 p-2 bg-slate-950/70 border-b border-slate-800 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-red-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Ficha Técnica</span>
          </button>

          <button
            onClick={() => setActiveTab('repairs')}
            className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'repairs'
                ? 'bg-red-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Reparaciones ({vehicleRepairs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('changes')}
            className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'changes'
                ? 'bg-red-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Cambios de Aceite/Filtros/Llantas ({vehicleChanges.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('maintenances')}
            className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'maintenances'
                ? 'bg-red-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Mantenimientos Realizados ({vehicleMaintenances.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('scheduled')}
            className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'scheduled'
                ? 'bg-red-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Servicios Programados & Alertas ({vehicleScheduled.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('fuel')}
            className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'fuel'
                ? 'bg-red-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Fuel className="w-3.5 h-3.5" />
            <span>Combustible ({vehicleFuel.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('field-sheets')}
            className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'field-sheets'
                ? 'bg-red-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FileSignature className="w-3.5 h-3.5" />
            <span>Hojas de Campo ({vehicleFieldSheets.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('parts')}
            className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'parts'
                ? 'bg-red-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Presupuestos Repuestos ({vehiclePartsSheets.length})</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-950/70 p-5 rounded-xl border border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider text-red-400">
                    Datos Técnicos del Vehículo
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Placa Identificadora:</span>
                      <span className="font-mono font-black text-white">{vehicle.plate}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Marca:</span>
                      <span className="font-semibold text-slate-200">{vehicle.brand}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Modelo:</span>
                      <span className="font-semibold text-slate-200">{vehicle.model}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Año de Fabricación:</span>
                      <span className="font-semibold text-slate-200">{vehicle.year}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Tipo de Vehículo:</span>
                      <span className="font-semibold text-slate-200">{vehicle.vehicleType}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Color:</span>
                      <span className="font-semibold text-slate-200">{vehicle.color || 'No especificado'}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">No. Motor / VIN:</span>
                      <span className="font-mono font-semibold text-slate-300">
                        {vehicle.engineNumber || vehicle.vin || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/70 p-5 rounded-xl border border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider text-red-400">
                    Resumen Financiero y Operativo
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Gasto en Reparaciones:</span>
                      <span className="font-mono font-bold text-white">{formatQuetzales(totalRepairsQ)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Gasto en Aceites y Filtros:</span>
                      <span className="font-mono font-bold text-white">{formatQuetzales(totalChangesQ)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Gasto en Mantenimientos:</span>
                      <span className="font-mono font-bold text-white">{formatQuetzales(totalMaintenanceQ)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Gasto en Combustible Registrado:</span>
                      <span className="font-mono font-bold text-emerald-400">{formatQuetzales(totalFuelQ)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-t-2 border-slate-700 font-bold text-sm">
                      <span className="text-slate-200">TOTAL INVERTIDO EN UNIDAD:</span>
                      <span className="font-mono text-red-400">{formatQuetzales(grandTotalCostQ)}</span>
                    </div>
                  </div>

                  {vehicle.notes && (
                    <div className="mt-4 p-3 bg-slate-900 rounded-lg text-xs text-slate-300">
                      <span className="font-bold text-slate-200 block mb-1">Notas y Rutas:</span>
                      {vehicle.notes}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REPAIRS HISTORIAL */}
          {activeTab === 'repairs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-red-500" />
                    Historial de Reparaciones Correctivas
                  </h3>
                  <p className="text-xs text-slate-400">
                    Registro de arreglos mecánicos, eléctricos y talleres externos.
                  </p>
                </div>
                <button
                  onClick={() => setModalType('repair')}
                  className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nueva Reparación</span>
                </button>
              </div>

              {vehicleRepairs.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl text-slate-400 text-xs">
                  No hay reparaciones registradas para este vehículo.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-3">Fecha</th>
                        <th className="p-3">Descripción de la Reparación</th>
                        <th className="p-3">Taller / Mecánico</th>
                        <th className="p-3">Kilometraje</th>
                        <th className="p-3">Costo (Q)</th>
                        <th className="p-3">Estado</th>
                        <th className="p-3 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {vehicleRepairs.map((repair) => (
                        <tr key={repair.id} className="hover:bg-slate-950/50">
                          <td className="p-3 font-semibold text-slate-300 whitespace-nowrap">{repair.date}</td>
                          <td className="p-3 text-white font-medium">
                            <div>{repair.description}</div>
                            {repair.mechanicNotes && (
                              <div className="text-[11px] text-slate-400 italic mt-0.5">
                                Nota: {repair.mechanicNotes}
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-slate-300">{repair.workshop}</td>
                          <td className="p-3 font-mono text-slate-300">{repair.odometerKm.toLocaleString()} km</td>
                          <td className="p-3 font-mono font-bold text-emerald-400">{formatQuetzales(repair.costQ)}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 text-[10px] font-semibold border border-slate-700">
                              {repair.status}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => onDeleteRepair(repair.id)}
                              className="text-slate-400 hover:text-rose-400 p-1"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CAMBIOS (ACEITE, FILTROS, LLANTAS) */}
          {activeTab === 'changes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <RotateCcw className="w-4 h-4 text-red-500" />
                    Historial de Cambios (Aceite, Filtros, Neumáticos, Frenos, Batería)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Seguimiento detallado de recambios consumibles y componentes.
                  </p>
                </div>
                <button
                  onClick={() => setModalType('change')}
                  className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Registrar Cambio</span>
                </button>
              </div>

              {vehicleChanges.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl text-slate-400 text-xs">
                  No hay cambios de componentes registrados para este vehículo.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-3">Fecha</th>
                        <th className="p-3">Categoría</th>
                        <th className="p-3">Marca / Detalles del Repuesto</th>
                        <th className="p-3">Km Cambio</th>
                        <th className="p-3">Próximo Km / Fecha</th>
                        <th className="p-3">Costo (Q)</th>
                        <th className="p-3 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {vehicleChanges.map((change) => (
                        <tr key={change.id} className="hover:bg-slate-950/50">
                          <td className="p-3 font-semibold text-slate-300 whitespace-nowrap">{change.date}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-md bg-red-950/60 text-red-300 font-bold border border-red-800/40 text-[11px]">
                              {change.category}
                            </span>
                          </td>
                          <td className="p-3 text-white">
                            <div className="font-semibold">{change.brandPart}</div>
                            <div className="text-[11px] text-slate-400">{change.details}</div>
                          </td>
                          <td className="p-3 font-mono text-slate-300">{change.odometerKm.toLocaleString()} km</td>
                          <td className="p-3 text-slate-300 font-mono text-[11px]">
                            {change.nextChangeKm ? `${change.nextChangeKm.toLocaleString()} km` : '-'}
                            {change.nextChangeDate && <div className="text-slate-400">{change.nextChangeDate}</div>}
                          </td>
                          <td className="p-3 font-mono font-bold text-emerald-400">{formatQuetzales(change.costQ)}</td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => onDeleteComponentChange(change.id)}
                              className="text-slate-400 hover:text-rose-400 p-1"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MANTENIMIENTOS REALIZADOS */}
          {activeTab === 'maintenances' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-red-500" />
                    Historial de Mantenimientos Realizados (Preventivo / Correctivo / Predictivo)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Servicios de rutina, engrase general, afinaciones periódicas y revisiones de kilometraje.
                  </p>
                </div>
                <button
                  onClick={() => setModalType('maintenance')}
                  className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo Mantenimiento</span>
                </button>
              </div>

              {vehicleMaintenances.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl text-slate-400 text-xs">
                  No hay mantenimientos registrados aún.
                </div>
              ) : (
                <div className="space-y-3">
                  {vehicleMaintenances.map((mnt) => (
                    <div
                      key={mnt.id}
                      className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl hover:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{mnt.title}</span>
                          <span className="px-2 py-0.5 bg-blue-950/60 text-blue-300 rounded font-semibold text-[10px] border border-blue-800/40">
                            {mnt.type}
                          </span>
                          {mnt.workOrderNumber && (
                            <span className="text-[10px] font-mono text-slate-400">
                              OT: {mnt.workOrderNumber}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-300 leading-relaxed">{mnt.description}</p>
                        <div className="text-[11px] text-slate-400 flex flex-wrap gap-3 pt-1">
                          <span>Fecha: <strong className="text-slate-200">{mnt.date}</strong></span>
                          <span>Taller: <strong className="text-slate-200">{mnt.workshop}</strong></span>
                          <span>Km: <strong className="text-slate-200">{mnt.odometerKm.toLocaleString()} km</strong></span>
                          {mnt.technicianName && (
                            <span>Técnico: <strong className="text-slate-200">{mnt.technicianName}</strong></span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:flex-col md:items-end gap-2 shrink-0 border-t md:border-t-0 pt-2 md:pt-0 border-slate-800">
                        <div className="font-mono text-sm font-black text-emerald-400">
                          {formatQuetzales(mnt.costQ)}
                        </div>
                        <button
                          onClick={() => onDeleteMaintenance(mnt.id)}
                          className="text-slate-400 hover:text-rose-400 p-1"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SERVICIOS PROGRAMADOS CON ALERTAS SEMÁFORO 🟢🟡🔴 */}
          {activeTab === 'scheduled' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-red-500" />
                    Historial de Servicios Programados con Alertas Semáforo
                  </h3>
                  <p className="text-xs text-slate-400">
                    🟢 Verde: Al día | 🟡 Amarillo: Próximo (≤30 días o ≤500 km) | 🔴 Rojo: Vencido por fecha o km
                  </p>
                </div>
                <button
                  onClick={() => setModalType('scheduled')}
                  className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Programar Servicio</span>
                </button>
              </div>

              {vehicleScheduled.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl text-slate-400 text-xs">
                  No hay servicios futuros programados para este vehículo.
                </div>
              ) : (
                <div className="space-y-3">
                  {vehicleScheduled.map((service) => {
                    const alert = calculateServiceAlert(service, vehicle);

                    return (
                      <div
                        key={service.id}
                        className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs transition-all ${
                          service.isCompleted
                            ? 'bg-slate-950/40 border-slate-800 opacity-70'
                            : alert.status === 'red'
                            ? 'bg-rose-950/20 border-rose-900/60'
                            : alert.status === 'yellow'
                            ? 'bg-amber-950/20 border-amber-900/60'
                            : 'bg-slate-950/70 border-slate-800'
                        }`}
                      >
                        <div className="space-y-1.5 max-w-2xl">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">{service.serviceName}</span>
                            <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-semibold text-[10px]">
                              {service.category}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-slate-300 pt-1">
                            <div>
                              <span className="text-slate-400 block">Fecha Límite:</span>
                              <span className="font-semibold">{service.dueDate}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">Kilometraje Meta:</span>
                              <span className="font-mono font-semibold">{service.targetKm.toLocaleString()} km</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">Costo Estimado:</span>
                              <span className="font-mono font-semibold text-emerald-400">
                                {formatQuetzales(service.estimatedCostQ || 0)}
                              </span>
                            </div>
                          </div>

                          {service.notes && (
                            <p className="text-[11px] text-slate-400 italic mt-1">
                              Nota: {service.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between md:flex-col md:items-end gap-2.5 shrink-0 border-t md:border-t-0 pt-2 md:pt-0 border-slate-800">
                          <AlertBadge alert={alert} />

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onToggleServiceComplete(service.id)}
                              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors ${
                                service.isCompleted
                                  ? 'bg-emerald-800 text-emerald-100 hover:bg-emerald-700'
                                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{service.isCompleted ? 'Completado' : 'Marcar Hecho'}</span>
                            </button>

                            <button
                              onClick={() => onDeleteScheduledService(service.id)}
                              className="text-slate-400 hover:text-rose-400 p-1"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: COMBUSTIBLE VINCULADO */}
          {activeTab === 'fuel' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Fuel className="w-4 h-4 text-amber-400" />
                    Registros de Combustible Vinculados a {vehicle.plate}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Historial de despachos y consumo semanal en Quetzales (Q).
                  </p>
                </div>
                <div className="font-mono text-sm font-bold text-emerald-400 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                  Total: {formatQuetzales(totalFuelQ)}
                </div>
              </div>

              {vehicleFuel.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl text-slate-400 text-xs">
                  No hay cargas de combustible registradas para esta placa.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-3">Fecha</th>
                        <th className="p-3">Semana / Año</th>
                        <th className="p-3">Gasolinera</th>
                        <th className="p-3">Odómetro</th>
                        <th className="p-3">Galones</th>
                        <th className="p-3">Factura</th>
                        <th className="p-3 font-mono text-right">Gasto en Q</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {vehicleFuel.map((fuel) => (
                        <tr key={fuel.id} className="hover:bg-slate-950/50">
                          <td className="p-3 font-semibold text-slate-300">{fuel.date}</td>
                          <td className="p-3 text-slate-300">Semana {fuel.weekNumber} - {fuel.year}</td>
                          <td className="p-3 text-white">{fuel.gasStation || '-'}</td>
                          <td className="p-3 font-mono text-slate-300">{fuel.odometerKm.toLocaleString()} km</td>
                          <td className="p-3 text-slate-300">{fuel.gallons ? `${fuel.gallons} gal` : '-'}</td>
                          <td className="p-3 font-mono text-slate-400">{fuel.invoiceNumber || '-'}</td>
                          <td className="p-3 font-mono font-bold text-emerald-400 text-right">
                            {formatQuetzales(fuel.amountQ)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: HOJAS DE TRABAJO DE CAMPO */}
          {activeTab === 'field-sheets' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <FileSignature className="w-4 h-4 text-red-500" />
                Hojas de Trabajo de Campo Asociadas
              </h3>

              {vehicleFieldSheets.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl text-slate-400 text-xs">
                  No hay órdenes de trabajo de campo creadas para este vehículo.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vehicleFieldSheets.map((sheet) => (
                    <div
                      key={sheet.id}
                      className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-red-400 font-mono">{sheet.sheetNumber}</span>
                        <span className="text-slate-300">{sheet.date}</span>
                      </div>
                      <div className="text-white font-semibold">
                        {sheet.maintenanceType} - Chofer: {sheet.driverName}
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">{sheet.workDone}</p>
                      <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-[11px]">
                        <span className="text-slate-400">Técnico: {sheet.technicianName}</span>
                        <span className="font-mono font-bold text-emerald-400">{formatQuetzales(sheet.totalCostQ)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 8: HOJAS DE REPUESTOS */}
          {activeTab === 'parts' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                Presupuestos y Hojas de Cálculo de Repuestos
              </h3>

              {vehiclePartsSheets.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl text-slate-400 text-xs">
                  No hay hojas de cálculo de repuestos vinculadas a este vehículo.
                </div>
              ) : (
                <div className="space-y-4">
                  {vehiclePartsSheets.map((ps) => (
                    <div
                      key={ps.id}
                      className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-mono font-bold text-red-400">{ps.sheetNumber}</span>
                          <h4 className="font-bold text-white text-sm">{ps.title}</h4>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-400 text-[11px] block">{ps.date}</span>
                          <span className="font-mono font-bold text-emerald-400 text-sm">
                            Total: {formatQuetzales(ps.totalCostQ)}
                          </span>
                        </div>
                      </div>

                      <div className="bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
                        <table className="w-full text-left text-[11px]">
                          <thead className="bg-slate-950 text-slate-400">
                            <tr>
                              <th className="p-2">Nombre del Repuesto</th>
                              <th className="p-2 text-right">Precio Unitario (Q)</th>
                              <th className="p-2 text-right">Subtotal (Q)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800">
                            {ps.items.map((item) => (
                              <tr key={item.id}>
                                <td className="p-2 text-slate-200">{item.name}</td>
                                <td className="p-2 text-right font-mono text-slate-300">{formatQuetzales(item.unitPriceQ)}</td>
                                <td className="p-2 text-right font-mono font-bold text-white">{formatQuetzales(item.subtotalQ)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* MODALS FOR ADDING RECORDS IN SUBFOLDER */}
      {modalType && (
        <RecordCreateModal
          type={modalType}
          plate={vehicle.plate}
          currentKm={vehicle.currentKm}
          onClose={() => setModalType(null)}
          onAddRepair={onAddRepair}
          onAddComponentChange={onAddComponentChange}
          onAddMaintenance={onAddMaintenance}
          onAddScheduledService={onAddScheduledService}
        />
      )}
    </div>
  );
};

interface RecordCreateModalProps {
  type: 'repair' | 'change' | 'maintenance' | 'scheduled';
  plate: string;
  currentKm: number;
  onClose: () => void;
  onAddRepair: (repair: RepairRecord) => void;
  onAddComponentChange: (change: ComponentChangeRecord) => void;
  onAddMaintenance: (maintenance: MaintenanceRecord) => void;
  onAddScheduledService: (service: ScheduledService) => void;
}

const RecordCreateModal: React.FC<RecordCreateModalProps> = ({
  type,
  plate,
  currentKm,
  onClose,
  onAddRepair,
  onAddComponentChange,
  onAddMaintenance,
  onAddScheduledService,
}) => {
  const today = new Date().toISOString().slice(0, 10);

  // States
  const [date, setDate] = useState(today);
  const [description, setDescription] = useState('');
  const [title, setTitle] = useState('');
  const [workshop, setWorkshop] = useState('Taller Central MYG');
  const [costQ, setCostQ] = useState<number>(0);
  const [km, setKm] = useState<number>(currentKm);
  const [notes, setNotes] = useState('');

  // Specifics
  const [category, setCategory] = useState<any>('Aceite de Motor');
  const [brandPart, setBrandPart] = useState('');
  const [nextChangeKm, setNextChangeKm] = useState<number>(currentKm + 10000);
  const [nextChangeDate, setNextChangeDate] = useState('');
  const [mntType, setMntType] = useState<any>('Preventivo');
  const [technician, setTechnician] = useState('');
  const [targetKm, setTargetKm] = useState<number>(currentKm + 5000);
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (type === 'repair') {
      onAddRepair({
        id: 'rep-' + Date.now(),
        plate,
        date,
        description,
        workshop,
        costQ: Number(costQ) || 0,
        odometerKm: Number(km) || 0,
        mechanicNotes: notes,
        status: 'Completado',
      });
    } else if (type === 'change') {
      onAddComponentChange({
        id: 'chg-' + Date.now(),
        plate,
        date,
        category,
        brandPart,
        details: description,
        costQ: Number(costQ) || 0,
        odometerKm: Number(km) || 0,
        nextChangeKm: nextChangeKm ? Number(nextChangeKm) : undefined,
        nextChangeDate: nextChangeDate || undefined,
      });
    } else if (type === 'maintenance') {
      onAddMaintenance({
        id: 'mnt-' + Date.now(),
        plate,
        date,
        type: mntType,
        title: title || 'Mantenimiento General',
        description,
        workshop,
        costQ: Number(costQ) || 0,
        odometerKm: Number(km) || 0,
        technicianName: technician,
        workOrderNumber: 'OT-' + new Date().getFullYear() + '-' + Math.floor(100 + Math.random() * 900),
      });
    } else if (type === 'scheduled') {
      onAddScheduledService({
        id: 'sch-' + Date.now(),
        plate,
        serviceName: title || 'Servicio Programado',
        category,
        dueDate: dueDate || today,
        targetKm: Number(targetKm) || currentKm + 5000,
        estimatedCostQ: Number(costQ) || 0,
        notes,
        isCompleted: false,
      });
    }

    onClose();
  };

  const titles = {
    repair: 'Registrar Reparación Correctiva',
    change: 'Registrar Cambio de Aceite / Filtro / Neumático',
    maintenance: 'Registrar Mantenimiento Realizado',
    scheduled: 'Programar Nuevo Servicio (Alertas 🟢🟡🔴)',
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <span className="font-mono text-xs px-2 py-0.5 bg-red-600 rounded text-white">{plate}</span>
            <span>{titles[type]}</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {type === 'scheduled' ? (
            <>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Nombre del Servicio Programado *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Cambio de Aceite y Filtros 190,000 km"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Fecha Límite *</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Kilometraje Meta (km) *</label>
                  <input
                    type="number"
                    required
                    value={targetKm}
                    onChange={(e) => setTargetKm(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-red-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none"
                  >
                    <option value="Aceite de Motor">Aceite de Motor</option>
                    <option value="Filtro de Aceite">Filtro de Aceite</option>
                    <option value="Filtro de Combustible">Filtro de Combustible</option>
                    <option value="Neumáticos / Llantas">Neumáticos / Llantas</option>
                    <option value="Frenos (Pastillas/Discos)">Frenos</option>
                    <option value="Revisión General">Revisión General</option>
                    <option value="Alineación y Balanceo">Alineación y Balanceo</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Costo Estimado (Q)</label>
                  <input
                    type="number"
                    value={costQ}
                    onChange={(e) => setCostQ(Number(e.target.value))}
                    placeholder="0.00"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none font-mono"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              {type === 'maintenance' && (
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Título del Mantenimiento *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej: Servicio Mayor de los 100,000 km"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-red-500"
                  />
                </div>
              )}

              {type === 'change' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Categoría del Cambio *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none"
                    >
                      <option value="Aceite de Motor">Aceite de Motor</option>
                      <option value="Aceite de Transmisión">Aceite de Transmisión</option>
                      <option value="Filtro de Aceite">Filtro de Aceite</option>
                      <option value="Filtro de Aire">Filtro de Aire</option>
                      <option value="Filtro de Combustible">Filtro de Combustible</option>
                      <option value="Neumáticos / Llantas">Neumáticos / Llantas</option>
                      <option value="Frenos (Pastillas/Discos)">Frenos</option>
                      <option value="Batería">Batería</option>
                      <option value="Refrigerante">Refrigerante</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Marca / Referencia</label>
                    <input
                      type="text"
                      value={brandPart}
                      onChange={(e) => setBrandPart(e.target.value)}
                      placeholder="Ej: Mobil Delvac, Donaldson..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Fecha *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Kilometraje al Realizar (km) *</label>
                  <input
                    type="number"
                    required
                    value={km}
                    onChange={(e) => setKm(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Descripción / Trabajos Realizados *</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detalle de las tareas, repuestos y observaciones..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Taller / Mecánico</label>
                  <input
                    type="text"
                    value={workshop}
                    onChange={(e) => setWorkshop(e.target.value)}
                    placeholder="Taller Central MYG"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Costo Total (Quetzales Q) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={costQ}
                    onChange={(e) => setCostQ(Number(e.target.value))}
                    placeholder="0.00"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none font-mono font-bold text-emerald-400"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Observaciones Adicionales</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Garantía, recomendaciones futuras, etc."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold shadow-lg shadow-red-900/30"
            >
              Guardar Registro
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
