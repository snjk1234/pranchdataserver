import { useEffect } from 'react';
import { useBranchStore } from '../store/branchStore';

export function useBranches() {
  const {
    branches,
    isLoading,
    error,
    fetchBranches,
    fetchBrands,
    fetchRegions,
    addBranch,
    updateBranch,
    closeBranch,
    reopenBranch,
    deleteBranch,
    getStats
  } = useBranchStore();

  useEffect(() => {
    // Make sure we have brands and regions loaded as well for correct joins
    fetchBrands();
    fetchRegions();
    fetchBranches();
  }, [fetchBranches, fetchBrands, fetchRegions]);

  return {
    branches,
    isLoading,
    error,
    refreshBranches: fetchBranches,
    addBranch,
    updateBranch,
    closeBranch,
    reopenBranch,
    deleteBranch,
    stats: getStats()
  };
}
