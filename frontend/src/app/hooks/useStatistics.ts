import { useState, useEffect } from 'react';
import { getAppointments } from '../services/api';

interface Statistics {
  total: number;
  upcoming?: number;
  completed: number;
  cancelled?: number;
  pending?: number;
  confirmed?: number;
}

interface UseStatisticsOptions {
  studentId?: string;
  counselorId?: string;
}

interface UseStatisticsReturn {
  statistics: Statistics | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useStatistics({
  studentId,
  counselorId,
}: UseStatisticsOptions): UseStatisticsReturn {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      let data: Statistics;

      if (studentId) {
        data = await fetchStudentStatistics(studentId);
      } else if (counselorId) {
        data = await fetchCounselorStatistics(counselorId);
      } else {
        throw new Error('Either studentId or counselorId must be provided');
      }

      setStatistics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (studentId || counselorId) {
      fetchData();
    }
  }, [studentId, counselorId]);

  return {
    statistics,
    loading,
    error,
    refresh: fetchData,
  };
}
