import { Calendar, Clock, RefreshCw } from 'lucide-react';
import { Badge } from './ui/badge';
import { Appointment } from '../lib/mockData';
import { formatDate, getStatusColor } from '../utils/formatters';

interface AppointmentCardProps {
  appointment: Appointment;
  onReschedule?: (appointment: Appointment) => void;
  canReschedule?: boolean;
  rescheduleMessage?: string;
}

export function AppointmentCard({
  appointment,
  onReschedule,
  canReschedule = false,
  rescheduleMessage = '',
}: AppointmentCardProps) {

  return (
    <div className="p-4 hover:bg-gray-50 transition">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-bold text-gray-900 text-sm">
            Counseling Session with {appointment.counselorName || 'TBD'}
          </h4>
        </div>
        <Badge className={`${getStatusColor(appointment.status)} border text-xs uppercase font-bold`}>
          {appointment.status}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-gray-600 mb-1">
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3 text-yellow-500" />
          {formatDate(appointment.date)}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-yellow-500" />
          {appointment.timeSlot}
        </span>
      </div>

      {appointment.purpose && (
        <p className="text-xs text-gray-600 mt-1">
          <span className="font-semibold">Purpose:</span> {appointment.purpose}
        </p>
      )}

      {appointment.status === 'cancelled' && appointment.cancellationReason && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
          <p className="text-xs font-semibold text-red-700 uppercase mb-0.5">
            Cancellation Reason:
          </p>
          <p className="text-xs text-red-800">{appointment.cancellationReason}</p>
        </div>
      )}

      {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
        <div className="mt-2">
          {canReschedule ? (
            <div className="space-y-1">
              <button
                onClick={() => onReschedule?.(appointment)}
                className="flex items-center gap-1 bg-blue-400 hover:bg-blue-500 text-white font-bold px-3 py-1 rounded uppercase text-xs tracking-wide transition"
              >
                <RefreshCw className="w-3 h-3" />
                Reschedule
              </button>
              {appointment.rescheduleCount && appointment.rescheduleCount > 0 && (
                <p className="text-xs text-gray-500 italic">
                  Rescheduled {appointment.rescheduleCount} time
                  {appointment.rescheduleCount !== 1 ? 's' : ''} ({3 - appointment.rescheduleCount}{' '}
                  remaining)
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">{rescheduleMessage}</p>
          )}
        </div>
      )}
    </div>
  );
}
