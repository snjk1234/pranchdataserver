import { useEffect } from 'react';
import { useBranchStore } from '../store/branchStore';

export function useRegions() {
  const { regions, isLoading, error, fetchRegions } = useBranchStore();

  useEffect(() => {
    if (regions.length === 0) {
      fetchRegions();
    }
  }, [regions, fetchRegions]);

  return {
    regions,
    isLoading,
    error,
    refreshRegions: fetchRegions
  };
}
