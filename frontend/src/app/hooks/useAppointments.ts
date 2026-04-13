import { useState, useEffect } from 'react';
import { Appointment } from '../lib/mockData';
import { getAppointments } from '../services/api';

interface UseAppointmentsOptions {
  studentId?: string;
  counselorId?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

interface UseAppointmentsReturn {
  appointments: Appointment[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useAppointments({
  studentId,
  counselorId,
  autoRefresh = false,
  refreshInterval = 3000,
}: UseAppointmentsOptions = {}): UseAppointmentsReturn {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getAppointments(studentId || "");

      if (!Array.isArray(data)) {
        setAppointments([]);
        return;
      }

      const mapped = data.map((a: any) => ({
        id: a.AppointmentID,
        studentId: a.StudentID,
        counselorId: a.CounselorID,
        date: a.AppointmentDate,
        timeSlot: a.AppointmentTime,
        status: a.BookingStatus || 'pending',
        purpose: a.ConcernDescription || '',
      }));

      setAppointments(mapped);
    } catch (err) {
      setError('Failed to fetch appointments');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    if (!autoRefresh) return;

    const interval = setInterval(fetchData, refreshInterval);
    return () => clearInterval(interval);
  }, [studentId, counselorId, autoRefresh, refreshInterval]);

  return {
    appointments,
    loading,
    error,
    refresh: fetchData,
  };
}