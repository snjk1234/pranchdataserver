import { useEffect } from 'react';
import { useBranchStore } from '../store/branchStore';

export function useBrands() {
  const { brands, isLoading, error, fetchBrands } = useBranchStore();

  useEffect(() => {
    if (brands.length === 0) {
      fetchBrands();
    }
  }, [brands, fetchBrands]);

  return {
    brands,
    isLoading,
    error,
    refreshBrands: fetchBrands
  };
}
