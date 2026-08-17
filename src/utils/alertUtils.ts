import { CalculatedAlert, ScheduledService, Vehicle } from '../types';

export function calculateServiceAlert(
  service: ScheduledService,
  vehicle?: Vehicle,
  referenceDate: Date = new Date()
): CalculatedAlert {
  if (service.isCompleted) {
    return {
      status: 'green',
      daysRemaining: 0,
      kmRemaining: 0,
      isDateDue: false,
      isKmDue: false,
      label: 'Completado',
      colorClass: 'text-emerald-400',
      bgClass: 'bg-emerald-500/15',
      borderClass: 'border-emerald-500/30',
    };
  }

  const currentKm = vehicle?.currentKm ?? 0;
  const kmRemaining = service.targetKm - currentKm;

  // Calculate days remaining
  const dueDate = new Date(service.dueDate + 'T23:59:59');
  const now = new Date(referenceDate.toISOString().split('T')[0] + 'T00:00:00');
  const diffTime = dueDate.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const isDateExpired = daysRemaining < 0;
  const isKmExpired = kmRemaining < 0;

  // 🔴 ROJO: Vencido — ya pasó fecha o kilometraje programado
  if (isDateExpired || isKmExpired) {
    let reason = '';
    if (isDateExpired && isKmExpired) reason = `Vencido (${Math.abs(daysRemaining)}d y ${Math.abs(kmRemaining).toLocaleString()} km)`;
    else if (isDateExpired) reason = `Vencido por fecha (${Math.abs(daysRemaining)} días atrás)`;
    else reason = `Vencido por kilometraje (${Math.abs(kmRemaining).toLocaleString()} km excedidos)`;

    return {
      status: 'red',
      daysRemaining,
      kmRemaining,
      isDateDue: isDateExpired,
      isKmDue: isKmExpired,
      label: reason,
      colorClass: 'text-rose-400',
      bgClass: 'bg-rose-500/15',
      borderClass: 'border-rose-500/40',
    };
  }

  // 🟡 AMARILLO: Próximo — faltan ≤ 30 días o ≤ 500 km
  if (daysRemaining <= 30 || kmRemaining <= 500) {
    let reason = '';
    if (daysRemaining <= 30 && kmRemaining <= 500) {
      reason = `Próximo: ${daysRemaining} días / ${kmRemaining.toLocaleString()} km`;
    } else if (daysRemaining <= 30) {
      reason = `Próximo: Faltan ${daysRemaining} días`;
    } else {
      reason = `Próximo: Faltan ${kmRemaining.toLocaleString()} km`;
    }

    return {
      status: 'yellow',
      daysRemaining,
      kmRemaining,
      isDateDue: false,
      isKmDue: false,
      label: reason,
      colorClass: 'text-amber-400',
      bgClass: 'bg-amber-500/15',
      borderClass: 'border-amber-500/40',
    };
  }

  // 🟢 VERDE: Al día — vigente (faltan > 30 días y > 500 km)
  return {
    status: 'green',
    daysRemaining,
    kmRemaining,
    isDateDue: false,
    isKmDue: false,
    label: `Al día: ${daysRemaining} días / ${kmRemaining.toLocaleString()} km`,
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-500/30',
  };
}

export function formatQuetzales(amount: number): string {
  return `Q ${Number(amount || 0).toLocaleString('es-GT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function calculateFleetAlertSummary(services: ScheduledService[], vehicles: Vehicle[]) {
  const summary = { green: 0, yellow: 0, red: 0, completed: 0, total: services.length };
  services.forEach((service) => {
    const vehicle = vehicles.find((v) => v.plate === service.plate);
    const alert = calculateServiceAlert(service, vehicle);
    if (service.isCompleted) {
      summary.completed++;
    } else if (alert.status === 'red') {
      summary.red++;
    } else if (alert.status === 'yellow') {
      summary.yellow++;
    } else {
      summary.green++;
    }
  });
  return summary;
}

