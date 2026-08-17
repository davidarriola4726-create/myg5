import React, { useState, useMemo } from 'react';
import {
  Fuel,
  Plus,
  Filter,
  TrendingUp,
  Calendar,
  DollarSign,
  Trash2,
  BarChart3,
  FileSpreadsheet,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { AppData, FuelLog } from '../types';
import { formatQuetzales, getWeekNumber } from '../utils/alertUtils';

interface FuelViewProps {
  data: AppData;
  onAddFuelLog: (log: FuelLog) => void;
  onDeleteFuelLog: (id: string) => void;
  onSelectVehicle: (plate: string) => void;
}

export const FuelView: React.FC<FuelViewProps> = ({
  data,
  onAddFuelLog,
  onDeleteFuelLog,
  onSelectVehicle,
}) => {
  const [filterPlate, setFilterPlate] = useState<string>('all');
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Form State
  const [formPlate, setFormPlate] = useState<string>(data.vehicles[0]?.plate || '');
  const [formDate, setFormDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [formAmountQ, setFormAmountQ] = useState<number>(0);
  const [formGallons, setFormGallons] = useState<number | ''>('');
  const [formOdometer, setFormOdometer] = useState<number>(0);
  const [formGasStation, setFormGasStation] = useState<string>('Puma / Shell / Texaco');
  const [formInvoice, setFormInvoice] = useState<string>('');

  // Filtered Fuel Logs
  const filteredLogs = useMemo(() => {
    return data.fuelLogs.filter((log) => {
      const matchesPlate = filterPlate === 'all' || log.plate === filterPlate;
      const matchesStart = !filterStartDate || log.date >= filterStartDate;
      const matchesEnd = !filterEndDate || log.date <= filterEndDate;
      return matchesPlate && matchesStart && matchesEnd;
    });
  }, [data.fuelLogs, filterPlate, filterStartDate, filterEndDate]);

  // Aggregate monthly sums per vehicle
  const monthlySumsByVehicle = useMemo(() => {
    const map = new Map<string, { plate: string; brand: string; totalQ: number; count: number }>();

    data.vehicles.forEach((v) => {
      map.set(v.plate, { plate: v.plate, brand: `${v.brand} ${v.model}`, totalQ: 0, count: 0 });
    });

    filteredLogs.forEach((log) => {
      const item = map.get(log.plate);
      if (item) {
        item.totalQ += log.amountQ;
        item.count += 1;
      }
    });

    return Array.from(map.values()).sort((a, b) => b.totalQ - a.totalQ);
  }, [data.vehicles, filteredLogs]);

  // Total Quetzales
  const grandTotalFuelQ = useMemo(() => {
    return filteredLogs.reduce((sum, item) => sum + item.amountQ, 0);
  }, [filteredLogs]);

  // Weekly Comparative Chart Data
  const weeklyChartData = useMemo(() => {
    // Group by weekNumber + year
    const weekMap = new Map<string, { weekLabel: string; [plate: string]: any }>();

    // Unique weeks present in filtered logs
    const sortedLogs = [...filteredLogs].sort((a, b) => a.date.localeCompare(b.date));

    sortedLogs.forEach((log) => {
      const key = `Semana ${log.weekNumber} (${log.year})`;
      if (!weekMap.has(key)) {
        weekMap.set(key, { weekLabel: key });
      }
      const entry = weekMap.get(key)!;
      entry[log.plate] = (entry[log.plate] || 0) + log.amountQ;
      entry['Total'] = (entry['Total'] || 0) + log.amountQ;
    });

    return Array.from(weekMap.values());
  }, [filteredLogs]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPlate || formAmountQ <= 0) {
      alert('Por favor ingrese una placa válida y un monto mayor a cero en Quetzales.');
      return;
    }

    const logDate = new Date(formDate);
    const weekNum = getWeekNumber(logDate);
    const logYear = logDate.getFullYear();

    const newLog: FuelLog = {
      id: 'fuel-' + Date.now(),
      plate: formPlate,
      date: formDate,
      weekNumber: weekNum,
      year: logYear,
      amountQ: Number(formAmountQ),
      gallons: formGallons ? Number(formGallons) : undefined,
      odometerKm: Number(formOdometer) || 0,
      gasStation: formGasStation,
      invoiceNumber: formInvoice,
    };

    onAddFuelLog(newLog);
    setIsModalOpen(false);

    // Reset fields
    setFormAmountQ(0);
    setFormGallons('');
    setFormInvoice('');
  };

  const plateColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6" id="fuel-view-root">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Fuel className="w-6 h-6 text-red-500" />
            Control de Consumo de Combustible (Quetzales Q)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Registro semanal por unidad, cálculo automático mensual y gráfica comparativa entre semanas.
          </p>
        </div>

        <button
          onClick={() => {
            const v = data.vehicles.find((x) => x.plate === formPlate) || data.vehicles[0];
            if (v) setFormOdometer(v.currentKm);
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-900/30 transition-all cursor-pointer text-xs sm:text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Consumo Semanal</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs font-semibold text-slate-400 mb-1">Gasto Total de Combustible</div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {formatQuetzales(grandTotalFuelQ)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Suma de registros filtrados</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs font-semibold text-slate-400 mb-1">Cargas / Facturas Registradas</div>
          <div className="text-2xl font-black text-white font-mono">{filteredLogs.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">Despachos de combustible</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs font-semibold text-slate-400 mb-1">Vehículos con Consumo</div>
          <div className="text-2xl font-black text-red-400 font-mono">
            {monthlySumsByVehicle.filter((v) => v.totalQ > 0).length} / {data.vehicles.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Unidades activas en el periodo</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Plate filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
            <Filter className="w-3.5 h-3.5 text-red-400" />
            <span>Placa:</span>
            <select
              value={filterPlate}
              onChange={(e) => setFilterPlate(e.target.value)}
              className="bg-transparent text-white font-mono font-bold outline-none cursor-pointer"
            >
              <option value="all">Todas las Placas</option>
              {data.vehicles.map((v) => (
                <option key={v.plate} value={v.plate}>
                  {v.plate} - {v.brand}
                </option>
              ))}
            </select>
          </div>

          {/* Date range */}
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5">
              <span className="text-slate-500">Desde:</span>
              <input
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
                className="bg-transparent text-white outline-none text-xs"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5">
              <span className="text-slate-500">Hasta:</span>
              <input
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
                className="bg-transparent text-white outline-none text-xs"
              />
            </div>
          </div>
        </div>

        {(filterPlate !== 'all' || filterStartDate || filterEndDate) && (
          <button
            onClick={() => {
              setFilterPlate('all');
              setFilterStartDate('');
              setFilterEndDate('');
            }}
            className="text-xs text-red-400 hover:text-red-300 underline font-semibold cursor-pointer"
          >
            Limpiar Filtros
          </button>
        )}
      </div>

      {/* Weekly Comparative Chart (Recharts) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-red-500" />
              Gráfica Comparativa de Consumo Semanal (Quetzales Q)
            </h3>
            <p className="text-xs text-slate-400">
              Compara el gasto de combustible entre semanas consecutivas por unidad vehicular.
            </p>
          </div>
        </div>

        {weeklyChartData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-slate-500 text-xs">
            No hay suficientes datos semanales para trazar la gráfica con los filtros seleccionados.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="weekLabel" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `Q${val}`} />
                <Tooltip
                  formatter={(value: any) => [formatQuetzales(Number(value)), 'Gasto']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                {data.vehicles.map((v, index) => (
                  <Bar
                    key={v.plate}
                    dataKey={v.plate}
                    name={`${v.plate} (${v.brand})`}
                    fill={plateColors[index % plateColors.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Grid: Suma Automática Mensual por Vehículo + Tabla de Registros */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Suma Automática Mensual por Vehículo */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              Suma Automática por Vehículo
            </h3>
            <p className="text-xs text-slate-400">Total acumulado en Quetzales</p>
          </div>

          <div className="space-y-2.5">
            {monthlySumsByVehicle.map((item) => (
              <div
                key={item.plate}
                onClick={() => onSelectVehicle(item.plate)}
                className="p-3 bg-slate-950/70 border border-slate-800/80 hover:border-red-500/50 rounded-xl flex items-center justify-between text-xs cursor-pointer transition-colors"
              >
                <div>
                  <div className="font-mono font-bold text-white flex items-center gap-1.5">
                    <span className="bg-red-600/80 text-white px-2 py-0.5 rounded text-[11px]">
                      {item.plate}
                    </span>
                    <span className="text-slate-300">{item.brand}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {item.count} despachos registrados
                  </div>
                </div>

                <div className="font-mono font-black text-sm text-emerald-400">
                  {formatQuetzales(item.totalQ)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Fuel Records Table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-red-500" />
                Historial de Despachos Semanales
              </h3>
              <p className="text-xs text-slate-400">
                Detalle cronológico de consumos y facturación en Quetzales
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-300">
              {filteredLogs.length} registros
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Fecha / Sem.</th>
                  <th className="p-3">Placa</th>
                  <th className="p-3">Gasolinera</th>
                  <th className="p-3">Km Odómetro</th>
                  <th className="p-3">Galones</th>
                  <th className="p-3 font-mono text-right">Gasto (Q)</th>
                  <th className="p-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-950/50">
                    <td className="p-3 whitespace-nowrap">
                      <div className="font-semibold text-white">{log.date}</div>
                      <div className="text-[10px] text-slate-400">Semana {log.weekNumber}</div>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => onSelectVehicle(log.plate)}
                        className="font-mono font-bold text-white bg-slate-800 px-2 py-0.5 rounded border border-slate-700 hover:bg-red-600"
                      >
                        {log.plate}
                      </button>
                    </td>
                    <td className="p-3 text-slate-300">{log.gasStation || '-'}</td>
                    <td className="p-3 font-mono text-slate-300">{log.odometerKm.toLocaleString()} km</td>
                    <td className="p-3 text-slate-300">{log.gallons ? `${log.gallons} gal` : '-'}</td>
                    <td className="p-3 font-mono font-bold text-emerald-400 text-right">
                      {formatQuetzales(log.amountQ)}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => onDeleteFuelLog(log.id)}
                        className="text-slate-400 hover:text-rose-400 p-1"
                        title="Eliminar registro"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal to Register Fuel */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Fuel className="w-5 h-5 text-red-500" />
                Registrar Consumo Semanal de Combustible
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Vehículo / Placa *</label>
                <select
                  required
                  value={formPlate}
                  onChange={(e) => {
                    const p = e.target.value;
                    setFormPlate(p);
                    const v = data.vehicles.find((x) => x.plate === p);
                    if (v) setFormOdometer(v.currentKm);
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold outline-none focus:border-red-500"
                >
                  {data.vehicles.map((v) => (
                    <option key={v.plate} value={v.plate}>
                      {v.plate} - {v.brand} {v.model} ({v.currentKm.toLocaleString()} km)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Fecha de Carga *</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Monto en Quetzales (Q) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formAmountQ || ''}
                    onChange={(e) => setFormAmountQ(Number(e.target.value))}
                    placeholder="Ej: 3500.00"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold text-emerald-400 outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Galones Cargados (Opcional)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formGallons}
                    onChange={(e) => setFormGallons(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="Ej: 95.5"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Kilometraje Odómetro *</label>
                  <input
                    type="number"
                    required
                    value={formOdometer}
                    onChange={(e) => setFormOdometer(Number(e.target.value))}
                    placeholder="184500"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Gasolinera / Estación</label>
                  <input
                    type="text"
                    value={formGasStation}
                    onChange={(e) => setFormGasStation(e.target.value)}
                    placeholder="Shell / Puma / Uno"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">No. Factura / Vale</label>
                  <input
                    type="text"
                    value={formInvoice}
                    onChange={(e) => setFormInvoice(e.target.value)}
                    placeholder="FAC-90123"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold shadow-lg shadow-red-900/30"
                >
                  Guardar Consumo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
