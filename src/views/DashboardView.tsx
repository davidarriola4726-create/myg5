import React from 'react';
import {
  Truck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Fuel,
  FileSignature,
  ArrowRight,
  TrendingUp,
  Plus,
  Wrench,
} from 'lucide-react';
import { AppData, ScheduledService, Vehicle } from '../types';
import { calculateServiceAlert, formatQuetzales } from '../utils/alertUtils';
import { AlertBadge } from '../components/AlertBadge';
import { BrandingLogo } from '../components/BrandingLogo';

interface DashboardViewProps {
  data: AppData;
  onSelectVehicle: (plate: string) => void;
  onNavigateTab: (tab: any) => void;
  onQuickAddVehicle: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  onSelectVehicle,
  onNavigateTab,
  onQuickAddVehicle,
}) => {
  // Aggregate stats
  const totalVehicles = data.vehicles.length;
  const activeVehicles = data.vehicles.filter((v) => v.status === 'Activo').length;
  const inWorkshop = data.vehicles.filter((v) => v.status === 'En Taller').length;

  // Evaluate all scheduled services alerts
  const alertStats = data.scheduledServices.reduce(
    (acc, service) => {
      const vehicle = data.vehicles.find((v) => v.plate === service.plate);
      const alert = calculateServiceAlert(service, vehicle);
      if (alert.status === 'red') acc.red.push({ service, vehicle, alert });
      else if (alert.status === 'yellow') acc.yellow.push({ service, vehicle, alert });
      else acc.green.push({ service, vehicle, alert });
      return acc;
    },
    {
      red: [] as Array<{ service: ScheduledService; vehicle?: Vehicle; alert: any }>,
      yellow: [] as Array<{ service: ScheduledService; vehicle?: Vehicle; alert: any }>,
      green: [] as Array<{ service: ScheduledService; vehicle?: Vehicle; alert: any }>,
    }
  );

  // Calculate monthly fuel expense in Quetzales for current month
  const totalFuelExpensesQ = data.fuelLogs.reduce((sum, item) => sum + item.amountQ, 0);
  const totalRepairsExpensesQ = data.repairs.reduce((sum, item) => sum + item.costQ, 0);
  const totalMaintenanceExpensesQ = data.maintenances.reduce((sum, item) => sum + item.costQ, 0);

  return (
    <div className="space-y-6" id="dashboard-view-root">
      {/* Top Welcome Banner with MYG Brand Identity */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="absolute right-0 top-0 bottom-0 opacity-15 pointer-events-none transform translate-x-8">
          <BrandingLogo size="hero" showText={false} />
        </div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            Flota Monitoreada en Tiempo Real
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Control de Mantenimiento <span className="text-red-500">MYG</span>
          </h2>
          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
            Gestione vehículos por placa única, supervise alertas semafóricas de kilometraje y fecha, controle consumo de combustible en Quetzales y registre hojas de trabajo de campo con firmas digitales.
          </p>

          <div className="flex flex-wrap gap-3 mt-5">
            <button
              onClick={onQuickAddVehicle}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-red-900/30 transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar Unidad</span>
            </button>
            <button
              onClick={() => onNavigateTab('calendar')}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-xs font-bold border border-slate-700 transition-all cursor-pointer"
            >
              <span>Ver Calendario de Servicios</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="dashboard-kpis">
        {/* Total Vehicles */}
        <div
          onClick={() => onNavigateTab('vehicles')}
          className="bg-slate-900 border border-slate-800 p-4 rounded-xl hover:border-slate-700 cursor-pointer transition-all hover:bg-slate-850"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Total Vehículos</span>
            <Truck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white">{totalVehicles}</div>
          <div className="text-[11px] text-slate-400 mt-1 flex gap-2">
            <span className="text-emerald-400 font-medium">{activeVehicles} Activos</span>
            <span>•</span>
            <span className="text-amber-400 font-medium">{inWorkshop} En Taller</span>
          </div>
        </div>

        {/* Vencidos (Red Alert) */}
        <div
          onClick={() => onNavigateTab('calendar')}
          className="bg-slate-900 border border-rose-900/50 p-4 rounded-xl hover:border-rose-700 cursor-pointer transition-all bg-gradient-to-br from-rose-950/20 to-slate-900"
        >
          <div className="flex items-center justify-between text-rose-300 mb-2">
            <span className="text-xs font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              Servicios Vencidos
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400">{alertStats.red.length}</div>
          <div className="text-[11px] text-rose-300/80 mt-1">
            Requieren atención urgente
          </div>
        </div>

        {/* Próximos (Yellow Alert) */}
        <div
          onClick={() => onNavigateTab('calendar')}
          className="bg-slate-900 border border-amber-900/50 p-4 rounded-xl hover:border-amber-700 cursor-pointer transition-all bg-gradient-to-br from-amber-950/20 to-slate-900"
        >
          <div className="flex items-center justify-between text-amber-300 mb-2">
            <span className="text-xs font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Servicios Próximos
            </span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">{alertStats.yellow.length}</div>
          <div className="text-[11px] text-amber-300/80 mt-1">
            ≤ 30 días o ≤ 500 km restantes
          </div>
        </div>

        {/* Total Combustible Registrado en Q */}
        <div
          onClick={() => onNavigateTab('fuel')}
          className="bg-slate-900 border border-slate-800 p-4 rounded-xl hover:border-slate-700 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Gasto Combustible</span>
            <Fuel className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-400">
            {formatQuetzales(totalFuelExpensesQ)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-400" />
            <span>{data.fuelLogs.length} cargas registradas</span>
          </div>
        </div>
      </div>

      {/* Critical Alerts Bar (If any red or yellow) */}
      {(alertStats.red.length > 0 || alertStats.yellow.length > 0) && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-red-500/20 text-red-400">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Alertas Activas por Fecha y Kilometraje
              </h3>
            </div>
            <button
              onClick={() => onNavigateTab('calendar')}
              className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1"
            >
              <span>Ver en Calendario</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[...alertStats.red, ...alertStats.yellow].slice(0, 4).map(({ service, vehicle, alert }) => (
              <div
                key={service.id}
                onClick={() => onSelectVehicle(service.plate)}
                className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800 hover:border-slate-700 cursor-pointer flex items-start justify-between gap-3 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-white border border-slate-700">
                      {service.plate}
                    </span>
                    <span className="text-xs text-slate-300 font-semibold truncate">
                      {service.serviceName}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Vehículo: {vehicle?.brand} {vehicle?.model} • Km Actual: {vehicle?.currentKm.toLocaleString()} km
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Fecha límite: <span className="text-slate-200">{service.dueDate}</span> • Meta: <span className="text-slate-200">{service.targetKm.toLocaleString()} km</span>
                  </div>
                </div>
                <AlertBadge alert={alert} showDetails={false} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid: Vehicles List + Quick Access */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vehicles Quick Access by Plate (2 Columns on large) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-red-500" />
                Unidades de la Flota por Placa
              </h3>
              <p className="text-xs text-slate-400">
                Haga clic en cualquier placa para abrir su ficha completa e historial
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('vehicles')}
              className="text-xs text-slate-300 hover:text-white font-medium flex items-center gap-1 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700"
            >
              <span>Ver Todos ({data.vehicles.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.vehicles.map((v) => {
              // Get vehicle specific alert counts
              const vehicleServices = data.scheduledServices.filter((s) => s.plate === v.plate);
              const hasRed = vehicleServices.some((s) => calculateServiceAlert(s, v).status === 'red');
              const hasYellow = vehicleServices.some((s) => calculateServiceAlert(s, v).status === 'yellow');

              return (
                <div
                  key={v.plate}
                  id={`dashboard-vehicle-card-${v.plate}`}
                  onClick={() => onSelectVehicle(v.plate)}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 hover:border-red-500/50 hover:bg-slate-950 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black px-2.5 py-1 rounded-md bg-red-600 text-white tracking-wider shadow-sm">
                        {v.plate}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          v.status === 'Activo'
                            ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/50'
                            : v.status === 'En Taller'
                            ? 'bg-amber-950/60 text-amber-400 border-amber-800/50'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {v.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {hasRed && <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" title="Servicio Vencido" />}
                      {hasYellow && !hasRed && <span className="w-2.5 h-2.5 rounded-full bg-amber-400" title="Servicio Próximo" />}
                      {!hasRed && !hasYellow && <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" title="Al Día" />}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-sm font-bold text-white group-hover:text-red-400 transition-colors">
                      {v.brand} {v.model} ({v.year})
                    </div>
                    <div className="text-xs text-slate-400 flex items-center justify-between">
                      <span>Tipo: {v.vehicleType}</span>
                      <span className="font-mono font-medium text-slate-200">
                        {v.currentKm.toLocaleString()} km
                      </span>
                    </div>
                    {v.driverAssigned && (
                      <div className="text-[11px] text-slate-400 truncate">
                        Chofer: <span className="text-slate-300">{v.driverAssigned}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Operations & Recent Field Work */}
        <div className="space-y-6">
          {/* Quick Action Shortcuts */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              Accesos Rápidos
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigateTab('field-work')}
                className="p-3 bg-slate-950/70 border border-slate-800 hover:border-slate-700 rounded-lg text-left transition-colors flex flex-col gap-1 cursor-pointer"
              >
                <FileSignature className="w-4 h-4 text-red-400" />
                <span className="text-xs font-bold text-white">Hoja de Campo</span>
                <span className="text-[10px] text-slate-400">Firmas digitales</span>
              </button>

              <button
                onClick={() => onNavigateTab('parts')}
                className="p-3 bg-slate-950/70 border border-slate-800 hover:border-slate-700 rounded-lg text-left transition-colors flex flex-col gap-1 cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold text-white">Hoja Repuestos</span>
                <span className="text-[10px] text-slate-400">Cálculo de costos Q</span>
              </button>

              <button
                onClick={() => onNavigateTab('fuel')}
                className="p-3 bg-slate-950/70 border border-slate-800 hover:border-slate-700 rounded-lg text-left transition-colors flex flex-col gap-1 cursor-pointer"
              >
                <Fuel className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-white">Registrar Combustible</span>
                <span className="text-[10px] text-slate-400">Gasto semanal en Q</span>
              </button>

              <button
                onClick={() => onNavigateTab('reports')}
                className="p-3 bg-slate-950/70 border border-slate-800 hover:border-slate-700 rounded-lg text-left transition-colors flex flex-col gap-1 cursor-pointer"
              >
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">Generar Reporte</span>
                <span className="text-[10px] text-slate-400">Exportar e Imprimir</span>
              </button>
            </div>
          </div>

          {/* Recent Field Sheets */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <FileSignature className="w-4 h-4 text-red-500" />
                Hojas de Campo Recientes
              </h3>
              <button
                onClick={() => onNavigateTab('field-work')}
                className="text-xs text-red-400 hover:text-red-300 font-semibold"
              >
                Ver todas
              </button>
            </div>

            <div className="space-y-2.5">
              {data.fieldWorkSheets.slice(0, 3).map((fw) => (
                <div
                  key={fw.id}
                  onClick={() => onNavigateTab('field-work')}
                  className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs hover:border-slate-700 cursor-pointer"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-red-400 font-mono">{fw.sheetNumber}</span>
                    <span className="font-mono bg-slate-800 px-1.5 py-0.5 rounded text-white text-[10px]">
                      {fw.plate}
                    </span>
                  </div>
                  <div className="text-slate-300 mt-1 text-[11px] truncate">
                    {fw.maintenanceType} • {fw.driverName}
                  </div>
                  <div className="text-slate-400 text-[10px] mt-0.5 flex justify-between">
                    <span>{fw.date}</span>
                    <span className="font-semibold text-emerald-400">{formatQuetzales(fw.totalCostQ)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
