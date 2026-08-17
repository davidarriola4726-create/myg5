import React from 'react';
import {
  LayoutDashboard,
  Truck,
  Calendar,
  Fuel,
  Calculator,
  FileSignature,
  FileBarChart,
  Database,
  Lock,
  Search,
  Bell,
  PlusCircle,
} from 'lucide-react';
import { BrandingLogo } from './BrandingLogo';
import { AppData } from '../types';
import { calculateServiceAlert } from '../utils/alertUtils';

export type ActiveTab =
  | 'dashboard'
  | 'vehicles'
  | 'vehicle-detail'
  | 'calendar'
  | 'fuel'
  | 'parts'
  | 'field-work'
  | 'reports'
  | 'sync';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onLock: () => void;
  data: AppData;
  onSelectVehicle: (plate: string) => void;
  onQuickAddVehicle: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onLock,
  data,
  onSelectVehicle,
  onQuickAddVehicle,
}) => {
  const [searchPlate, setSearchPlate] = React.useState('');

  // Calculate active alerts count
  const alertsCount = data.scheduledServices.reduce(
    (acc, service) => {
      const vehicle = data.vehicles.find((v) => v.plate === service.plate);
      const alert = calculateServiceAlert(service, vehicle);
      if (alert.status === 'red') acc.red++;
      else if (alert.status === 'yellow') acc.yellow++;
      return acc;
    },
    { red: 0, yellow: 0 }
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchPlate.trim()) return;
    const found = data.vehicles.find(
      (v) => v.plate.toLowerCase() === searchPlate.trim().toLowerCase()
    );
    if (found) {
      onSelectVehicle(found.plate);
      setSearchPlate('');
    } else {
      // Find partial or navigate to vehicles list
      setActiveTab('vehicles');
    }
  };

  const navItems = [
    { id: 'dashboard' as ActiveTab, label: 'Panel', icon: LayoutDashboard },
    { id: 'vehicles' as ActiveTab, label: 'Vehículos', icon: Truck, count: data.vehicles.length },
    { id: 'calendar' as ActiveTab, label: 'Calendario', icon: Calendar },
    { id: 'fuel' as ActiveTab, label: 'Combustible', icon: Fuel },
    { id: 'parts' as ActiveTab, label: 'Repuestos', icon: Calculator },
    { id: 'field-work' as ActiveTab, label: 'Trabajo Campo', icon: FileSignature },
    { id: 'reports' as ActiveTab, label: 'Informes', icon: FileBarChart },
    { id: 'sync' as ActiveTab, label: 'Sincronizar / SQLite', icon: Database },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo Brand */}
          <div
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
            id="nav-brand-header"
          >
            <BrandingLogo size="sm" showText={false} />
            <div className="flex flex-col">
              <span className="text-sm font-black tracking-wide text-white flex items-center gap-1">
                MYG <span className="text-red-500 font-bold hidden sm:inline">CONTROL</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium hidden md:block">
                Mantenimiento de Flota
              </span>
            </div>
          </div>

          {/* Quick Search by Plate Form */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden lg:flex items-center max-w-xs w-full"
            id="nav-plate-search-form"
          >
            <Search className="absolute left-3 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchPlate}
              onChange={(e) => setSearchPlate(e.target.value.toUpperCase())}
              placeholder="Buscar por placa (ej: C-104BXZ)..."
              className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-8 pr-16 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            />
            <button
              type="submit"
              className="absolute right-1.5 px-2 py-0.5 bg-red-600 hover:bg-red-500 text-white rounded text-[10px] font-bold"
            >
              Ir a Ficha
            </button>
          </form>

          {/* Action Icons & Security */}
          <div className="flex items-center gap-2">
            {/* Quick Add Vehicle Button */}
            <button
              id="btn-quick-add-vehicle"
              onClick={onQuickAddVehicle}
              className="hidden sm:flex items-center gap-1.5 bg-red-600/90 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Nuevo Vehículo</span>
            </button>

            {/* Alerts Status Pill */}
            {(alertsCount.red > 0 || alertsCount.yellow > 0) && (
              <button
                onClick={() => setActiveTab('calendar')}
                className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs hover:border-slate-600 transition-colors"
                title={`${alertsCount.red} servicios vencidos, ${alertsCount.yellow} próximos`}
              >
                <Bell className="w-3.5 h-3.5 text-slate-300" />
                {alertsCount.red > 0 && (
                  <span className="px-1.5 py-0.2 bg-rose-600 text-white text-[10px] font-bold rounded-full">
                    {alertsCount.red}
                  </span>
                )}
                {alertsCount.yellow > 0 && (
                  <span className="px-1.5 py-0.2 bg-amber-500 text-slate-950 text-[10px] font-bold rounded-full">
                    {alertsCount.yellow}
                  </span>
                )}
              </button>
            )}

            {/* Lock App Button */}
            <button
              id="btn-lock-session"
              onClick={onLock}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
              title="Bloquear sesión (myg2026)"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2 -mb-px border-t border-slate-800/80">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-red-600 text-white shadow-md shadow-red-900/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-black/30 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
