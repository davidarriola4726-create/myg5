import React, { useState } from 'react';
import {
  FileText,
  Printer,
  FileDown,
  Calendar,
  Truck,
  Database,
  Download,
  Filter,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Code,
} from 'lucide-react';
import { AppData, Vehicle } from '../types';
import { formatQuetzales } from '../utils/alertUtils';
import { exportDateRangeReportPDF, exportVehicleDossierPDF } from '../utils/pdfGenerator';
import { generateSQLiteSQL } from '../services/storage';

interface ReportsViewProps {
  data: AppData;
  onSelectVehicle: (plate: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ data, onSelectVehicle }) => {
  const [selectedPlate, setSelectedPlate] = useState<string>(data.vehicles[0]?.plate || '');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [sqlCopied, setSqlCopied] = useState<boolean>(false);

  const vehicle = data.vehicles.find((v) => v.plate === selectedPlate);

  // Generate vehicle report PDF
  const handleExportVehiclePDF = () => {
    if (!vehicle) return;
    exportVehicleDossierPDF(vehicle, data);
  };

  // Generate Date Range Report PDF
  const handleExportDateRangePDF = () => {
    exportDateRangeReportPDF(startDate, endDate, data);
  };

  // Download SQL script
  const handleDownloadSQL = () => {
    const sqlContent = generateSQLiteSQL(data);
    const blob = new Blob([sqlContent], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MYG_Mantenimiento_SQLite_Dump_${new Date().toISOString().slice(0, 10)}.sql`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Download JSON Backup
  const handleDownloadJSON = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MYG_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  // Totals calculations
  const totalMntQ = data.maintenances.reduce((s, m) => s + m.costQ, 0);
  const totalRepQ = data.repairs.reduce((s, r) => s + r.costQ, 0);
  const totalFuelQ = data.fuelLogs.reduce((s, f) => s + f.amountQ, 0);
  const grandTotalQ = totalMntQ + totalRepQ + totalFuelQ;

  return (
    <div className="space-y-6" id="reports-view-root">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-red-500" />
            Informes, Exportación PDF y Base de Datos SQLite
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Generación de fichas técnicas por vehículo, balances consolidados por fechas y respaldos SQL.
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-700 transition-all cursor-pointer w-fit"
        >
          <Printer className="w-4 h-4 text-blue-400" />
          <span>Imprimir Vista Actual</span>
        </button>
      </div>

      {/* Global Financial Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-semibold mb-1">Mantenimientos Totales</div>
          <div className="text-xl font-black font-mono text-blue-400">{formatQuetzales(totalMntQ)}</div>
          <div className="text-[10px] text-slate-400 mt-1">{data.maintenances.length} órdenes registradas</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-semibold mb-1">Reparaciones Totales</div>
          <div className="text-xl font-black font-mono text-amber-400">{formatQuetzales(totalRepQ)}</div>
          <div className="text-[10px] text-slate-400 mt-1">{data.repairs.length} correctivos ejecutados</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-semibold mb-1">Combustible Total</div>
          <div className="text-xl font-black font-mono text-emerald-400">{formatQuetzales(totalFuelQ)}</div>
          <div className="text-[10px] text-slate-400 mt-1">{data.fuelLogs.length} despachos cargados</div>
        </div>

        <div className="bg-slate-900 border border-red-900/50 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-semibold mb-1">Gasto Total Flota (Q)</div>
          <div className="text-xl font-black font-mono text-red-500">{formatQuetzales(grandTotalQ)}</div>
          <div className="text-[10px] text-slate-400 mt-1">Inversión global acumulada</div>
        </div>
      </div>

      {/* Report Types Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Report 1: By Vehicle Dossier */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-950/60 border border-red-800/60 rounded-xl text-red-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">1. Informe Completo por Vehículo</h3>
              <p className="text-xs text-slate-400">
                Ficha técnica oficial en PDF: historial de reparaciones, cambios, mantenimientos, combustible y costos.
              </p>
            </div>
          </div>

          <div className="space-y-3 bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Seleccione la Placa a Exportar:</label>
              <select
                value={selectedPlate}
                onChange={(e) => setSelectedPlate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold outline-none focus:border-red-500"
              >
                {data.vehicles.map((v) => (
                  <option key={v.plate} value={v.plate}>
                    {v.plate} — {v.brand} {v.model} ({v.year})
                  </option>
                ))}
              </select>
            </div>

            {vehicle && (
              <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 space-y-1.5 text-slate-300">
                <div className="flex justify-between">
                  <span>Odómetro actual:</span>
                  <span className="font-mono font-bold text-white">{vehicle.currentKm.toLocaleString()} km</span>
                </div>
                <div className="flex justify-between">
                  <span>Chofer asignado:</span>
                  <span className="font-medium text-white">{vehicle.driverAssigned || 'Sin asignar'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Mantenimientos / Reparaciones:</span>
                  <span className="font-mono text-white">
                    {data.maintenances.filter((m) => m.plate === vehicle.plate).length} mnt /{' '}
                    {data.repairs.filter((r) => r.plate === vehicle.plate).length} rep
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={handleExportVehiclePDF}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-red-900/30 transition-all cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Descargar PDF de Ficha {selectedPlate}</span>
            </button>
          </div>
        </div>

        {/* Report 2: By Date Range */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-950/60 border border-blue-800/60 rounded-xl text-blue-400">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">2. Informe por Rango de Fechas</h3>
              <p className="text-xs text-slate-400">
                Resumen ejecutivo en PDF de todas las operaciones, gastos y actividades en un periodo determinado.
              </p>
            </div>
          </div>

          <div className="space-y-3 bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Fecha de Inicio:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Fecha de Fin:</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 text-slate-300 text-[11px] leading-relaxed">
              Incluye listado consolidado de mantenimientos preventivos, reparaciones mecánicas y cargas de combustible entre las fechas seleccionadas.
            </div>

            <button
              onClick={handleExportDateRangePDF}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-blue-900/30 transition-all cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Descargar PDF por Rango de Fechas</span>
            </button>
          </div>
        </div>
      </div>

      {/* Database Export & SQLite Backup Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-emerald-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                Exportación de Base de Datos (SQLite & JSON)
              </h3>
              <p className="text-xs text-slate-400">
                Respaldo completo de esquemas y registros relacionales para persistencia local en dispositivos y sincronización.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleDownloadSQL}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Script .SQL (SQLite)</span>
            </button>
            <button
              onClick={handleDownloadJSON}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-700 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Descargar JSON Backup</span>
            </button>
          </div>
        </div>

        {/* SQLite Schema preview box */}
        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
            <span className="font-bold text-emerald-400">-- Esquema SQLite nativo para Android / Room</span>
            <span>UTF-8 SQLite 3</span>
          </div>
          <pre className="text-slate-400 text-[10px] leading-relaxed">
{`CREATE TABLE IF NOT EXISTS vehicles (
  plate TEXT PRIMARY KEY, brand TEXT, model TEXT, year INTEGER,
  currentKm INTEGER, vehicleType TEXT, driverAssigned TEXT, status TEXT
);

CREATE TABLE IF NOT EXISTS scheduled_services (
  id TEXT PRIMARY KEY, plate TEXT, serviceName TEXT, targetKm INTEGER,
  dueDate TEXT, isCompleted INTEGER, FOREIGN KEY(plate) REFERENCES vehicles(plate)
);

CREATE TABLE IF NOT EXISTS fuel_logs (
  id TEXT PRIMARY KEY, plate TEXT, date TEXT, weekNumber INTEGER, year INTEGER,
  amountQ REAL, gallons REAL, odometerKm INTEGER, gasStation TEXT,
  FOREIGN KEY(plate) REFERENCES vehicles(plate)
);`}
          </pre>
        </div>
      </div>
    </div>
  );
};
