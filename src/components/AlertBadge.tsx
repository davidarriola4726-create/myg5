import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { CalculatedAlert, ScheduledService, Vehicle } from '../types';
import { calculateServiceAlert } from '../utils/alertUtils';

interface AlertBadgeProps {
  service?: ScheduledService;
  vehicle?: Vehicle;
  alert?: CalculatedAlert;
  showDetails?: boolean;
  compact?: boolean;
}

export const AlertBadge: React.FC<AlertBadgeProps> = ({
  service,
  vehicle,
  alert: propAlert,
  showDetails = true,
  compact = false,
}) => {
  const alertData = propAlert || (service ? calculateServiceAlert(service, vehicle) : null);

  if (!alertData) return null;

  const { status, label, daysRemaining, kmRemaining } = alertData;

  const config = {
    green: {
      icon: CheckCircle2,
      dotColor: 'bg-emerald-500',
      textColor: 'text-emerald-400',
      badgeBg: 'bg-emerald-950/60 border-emerald-800/60',
      textLabel: 'Al día',
    },
    yellow: {
      icon: Clock,
      dotColor: 'bg-amber-400 animate-pulse',
      textColor: 'text-amber-400',
      badgeBg: 'bg-amber-950/60 border-amber-800/60',
      textLabel: 'Próximo',
    },
    red: {
      icon: XCircle,
      dotColor: 'bg-rose-500 animate-ping',
      textColor: 'text-rose-400',
      badgeBg: 'bg-rose-950/70 border-rose-700/80',
      textLabel: 'Vencido',
    },
  }[status];

  const Icon = config.icon;

  if (compact) {
    return (
      <span
        title={label}
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold ${config.badgeBg} ${config.textColor}`}
      >
        <span className={`w-2 h-2 rounded-full ${config.dotColor}`} />
        <span>{config.textLabel}</span>
      </span>
    );
  }

  return (
    <div
      className={`inline-flex flex-col gap-0.5 px-2.5 py-1.5 rounded-lg border text-xs ${config.badgeBg}`}
    >
      <div className="flex items-center gap-1.5 font-bold">
        <Icon className={`w-3.5 h-3.5 ${config.textColor} shrink-0`} />
        <span className={config.textColor}>{config.textLabel}</span>
      </div>
      {showDetails && (
        <span className="text-[11px] text-slate-300 font-medium">
          {label}
        </span>
      )}
    </div>
  );
};
