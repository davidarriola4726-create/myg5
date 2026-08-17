import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Truck,
  Layers,
} from 'lucide-react';
import { AppData, ScheduledService, MaintenanceRecord, Vehicle } from '../types';
import { calculateServiceAlert, formatQuetzales } from '../utils/alertUtils';
import { AlertBadge } from '../components/AlertBadge';

interface CalendarViewProps {
  data: AppData;
  onSelectVehicle: (plate: string) => void;
  onToggleCompleteService: (id: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  data,
  onSelectVehicle,
  onToggleCompleteService,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 7, 1)); // August 2026 default to align with seed
  const [selectedPlate, setSelectedPlate] = useState<string>('all');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'scheduled' | 'completed'>('all');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  const daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  // Navigate months
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  // Filter items by plate
  const scheduledServices = data.scheduledServices.filter(
    (s) => selectedPlate === 'all' || s.plate === selectedPlate
  );
  const maintenanceRecords = data.maintenances.filter(
    (m) => selectedPlate === 'all' || m.plate === selectedPlate
  );

  // Helper to get events for a date string YYYY-MM-DD
  const getEventsForDate = (dateStr: string) => {
    const scheduled = scheduledServices.filter((s) => s.dueDate === dateStr);
    const completedMnt = maintenanceRecords.filter((m) => m.date === dateStr);
    const completedSch = scheduledServices.filter(
      (s) => s.isCompleted && s.completedDate === dateStr
    );
    return {
      scheduled,
      maintenances: completedMnt,
      completedServices: completedSch,
      total: scheduled.length + completedMnt.length + completedSch.length,
    };
  };

  // Build calendar matrix
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const calendarCells = [];

  // Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const prevMonthIdx = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const dateStr = `${prevYear}-${String(prevMonthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    calendarCells.push({ day, dateStr, isCurrentMonth: false });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    calendarCells.push({ day, dateStr, isCurrentMonth: true });
  }

  // Next month leading days to complete grid
  const remainingCells = 42 - calendarCells.length;
  for (let day = 1; day <= remainingCells; day++) {
    const nextMonthIdx = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    const dateStr = `${nextYear}-${String(nextMonthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    calendarCells.push({ day, dateStr, isCurrentMonth: false });
  }

  // Selected date events
  const selectedDateEvents = selectedDay ? getEventsForDate(selectedDay) : null;

  return (
    <div className="space-y-6" id="calendar-view-root">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-red-500" />
            Calendario de Servicios y Mantenimientos
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Supervise fechas de vencimiento, alertas semáforo (🟢🟡🔴) y servicios realizados por vehículo.
          </p>
        </div>

        {/* Filter by Plate */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300">
            <Filter className="w-3.5 h-3.5 text-red-400" />
            <span>Vehículo:</span>
            <select
              value={selectedPlate}
              onChange={(e) => setSelectedPlate(e.target.value)}
              className="bg-transparent text-white font-mono font-bold outline-none cursor-pointer"
            >
              <option value="all">Todas las Placas ({data.vehicles.length})</option>
              {data.vehicles.map((v) => (
                <option key={v.plate} value={v.plate}>
                  {v.plate} - {v.brand} {v.model}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Alert Color Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-3.5 rounded-xl text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-bold text-slate-300 text-xs">Código de Alertas:</span>
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>🟢 Al Día (Vigente &gt;30d y &gt;500km)</span>
          </div>
          <div className="flex items-center gap-1.5 text-amber-400">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span>🟡 Próximo (≤30 días o ≤500 km)</span>
          </div>
          <div className="flex items-center gap-1.5 text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span>🔴 Vencido (Fecha o km rebasados)</span>
          </div>
          <div className="flex items-center gap-1.5 text-blue-400">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>🔵 Mantenimiento Realizado</span>
          </div>
        </div>

        {/* Quick Month Navigator */}
        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-bold text-white min-w-[130px] text-center">
            {monthNames[month]} {year}
          </span>
          <button
            onClick={nextMonth}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={goToToday}
            className="text-[11px] bg-red-600/80 hover:bg-red-600 text-white px-2 py-1 rounded font-bold ml-1"
          >
            Hoy
          </button>
        </div>
      </div>

      {/* Main Calendar Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 bg-slate-950/90 border-b border-slate-800 text-center py-2.5 text-xs font-bold text-slate-400">
          {daysOfWeek.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        {/* Calendar Cells */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-800/80 bg-slate-950/40">
          {calendarCells.map((cell, idx) => {
            const { day, dateStr, isCurrentMonth } = cell;
            const events = getEventsForDate(dateStr);
            const isSelected = selectedDay === dateStr;
            const isToday = dateStr === new Date().toISOString().slice(0, 10);

            return (
              <div
                key={idx}
                id={`cal-cell-${dateStr}`}
                onClick={() => setSelectedDay(dateStr)}
                className={`min-h-[105px] p-2 flex flex-col justify-between transition-colors cursor-pointer relative ${
                  isCurrentMonth ? 'bg-slate-900/90 hover:bg-slate-850' : 'bg-slate-950/50 opacity-40 hover:opacity-75'
                } ${isSelected ? 'ring-2 ring-red-500 bg-slate-800/90 z-10' : ''}`}
              >
                {/* Day Number Header */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${
                      isToday
                        ? 'bg-red-600 text-white shadow-sm'
                        : isCurrentMonth
                        ? 'text-slate-200'
                        : 'text-slate-500'
                    }`}
                  >
                    {day}
                  </span>

                  {events.total > 0 && (
                    <span className="text-[10px] font-bold px-1.5 rounded-full bg-slate-800 text-slate-300">
                      {events.total}
                    </span>
                  )}
                </div>

                {/* Event Tags inside Day Cell */}
                <div className="space-y-1 mt-1 overflow-hidden">
                  {/* Scheduled Services */}
                  {events.scheduled.slice(0, 2).map((s) => {
                    const vehicle = data.vehicles.find((v) => v.plate === s.plate);
                    const alert = calculateServiceAlert(s, vehicle);

                    const bg =
                      alert.status === 'red'
                        ? 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                        : alert.status === 'yellow'
                        ? 'bg-amber-950/80 text-amber-300 border-amber-800/60'
                        : 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';

                    return (
                      <div
                        key={s.id}
                        className={`text-[10px] p-1 rounded font-semibold truncate border ${bg}`}
                        title={`${s.plate}: ${s.serviceName}`}
                      >
                        <span className="font-mono mr-1">{s.plate}</span>
                        <span>{s.serviceName}</span>
                      </div>
                    );
                  })}

                  {/* Maintenances Completed */}
                  {events.maintenances.slice(0, 1).map((m) => (
                    <div
                      key={m.id}
                      className="text-[10px] p-1 rounded font-semibold truncate bg-blue-950/80 text-blue-300 border border-blue-800/60"
                      title={`${m.plate}: ${m.title}`}
                    >
                      <span className="font-mono mr-1">{m.plate}</span>
                      <span>✓ {m.title}</span>
                    </div>
                  ))}

                  {events.total > 3 && (
                    <div className="text-[9px] text-slate-400 font-bold text-center">
                      +{events.total - 2} más...
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Date Detail Drawer / Modal when clicking a date */}
      {selectedDay && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <span className="text-xs font-semibold text-red-400 uppercase tracking-wider">
                Eventos para la Fecha Seleccionada
              </span>
              <h3 className="text-lg font-black text-white">{selectedDay}</h3>
            </div>
            <button
              onClick={() => setSelectedDay(null)}
              className="text-slate-400 hover:text-white px-3 py-1 bg-slate-800 rounded-lg text-xs font-bold"
            >
              Cerrar Vista
            </button>
          </div>

          {selectedDateEvents && selectedDateEvents.total === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              No hay servicios programados ni mantenimientos registrados en esta fecha.
            </p>
          ) : (
            <div className="space-y-3">
              {/* Scheduled Services */}
              {selectedDateEvents?.scheduled.map((service) => {
                const vehicle = data.vehicles.find((v) => v.plate === service.plate);
                const alert = calculateServiceAlert(service, vehicle);

                return (
                  <div
                    key={service.id}
                    className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onSelectVehicle(service.plate)}
                          className="font-mono font-black text-xs px-2.5 py-1 bg-red-600 text-white rounded hover:bg-red-500"
                        >
                          {service.plate}
                        </button>
                        <span className="font-bold text-white text-sm">{service.serviceName}</span>
                        <span className="text-slate-400">({service.category})</span>
                      </div>
                      <div className="text-slate-300">
                        Vehículo: {vehicle?.brand} {vehicle?.model} • Km Actual: {vehicle?.currentKm.toLocaleString()} km • Meta: {service.targetKm.toLocaleString()} km
                      </div>
                      {service.notes && (
                        <div className="text-slate-400 italic">Nota: {service.notes}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <AlertBadge alert={alert} />
                      <button
                        onClick={() => onToggleCompleteService(service.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                          service.isCompleted
                            ? 'bg-emerald-800 text-white'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{service.isCompleted ? 'Completado' : 'Marcar Hecho'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Completed Maintenances */}
              {selectedDateEvents?.maintenances.map((mnt) => (
                <div
                  key={mnt.id}
                  className="p-4 rounded-xl bg-blue-950/30 border border-blue-900/60 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onSelectVehicle(mnt.plate)}
                        className="font-mono font-black text-xs px-2.5 py-1 bg-blue-600 text-white rounded hover:bg-blue-500"
                      >
                        {mnt.plate}
                      </button>
                      <span className="font-bold text-white text-sm">Mantenimiento: {mnt.title}</span>
                      <span className="px-2 py-0.5 bg-blue-900 text-blue-200 rounded font-semibold text-[10px]">
                        {mnt.type}
                      </span>
                    </div>
                    <div className="text-slate-300">{mnt.description}</div>
                    <div className="text-slate-400 text-[11px]">
                      Taller: {mnt.workshop} • Km: {mnt.odometerKm.toLocaleString()} km
                    </div>
                  </div>

                  <div className="font-mono font-bold text-emerald-400 text-sm">
                    {formatQuetzales(mnt.costQ)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
