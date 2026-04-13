import { useState, useEffect } from 'react';
import { User } from '../lib/mockData';
import { fetchUserProfile, updateUserProfile } from '../services/api';

interface UseProfileReturn {
  profile: User | null;
  loading: boolean;
  error: string | null;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  refresh: () => void;
}

/**
 * Custom hook for managing user profile
 * Handles profile fetching and updates with loading/error states
 */
export function useProfile(): UseProfileReturn {
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchUserProfile();
      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const update = async (updates: Partial<User>) => {
    try {
      setError(null);
      const updated = await updateUserProfile(updates);
      setProfile(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
      throw err;
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    profile,
    loading,
    error,
    updateProfile: update,
    refresh: fetchData,
  };
}
