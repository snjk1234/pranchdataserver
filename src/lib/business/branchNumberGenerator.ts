import { supabase } from '../supabase/client';

/**
 * Generates a unique branch number based on brand and region codes.
 * Format: [BRAND_CODE]-[REGION_CODE]-[3-DIGIT-SEQUENCE]
 * Example: GB-RUH-005
 * 
 * @param brandCode e.g., 'GB'
 * @param regionCode e.g., 'RUH'
 * @param existingCount Optional count of existing branches for this combination to speed up client-side fallback
 */
export async function generateBranchNumber(
  brandCode: string,
  regionCode: string,
  existingCount?: number
): Promise<string> {
  const normalizedBrand = brandCode.trim().toUpperCase();
  const normalizedRegion = regionCode.trim().toUpperCase();
  
  let nextSequence = 1;

  try {
    // If supabase is configured, fetch the current count from db
    const { count, error } = await supabase
      .from('branches')
      .select('*', { count: 'exact', head: true });

    if (!error && count !== null) {
      // Find branches starting with this prefix
      const prefix = `${normalizedBrand}-${normalizedRegion}-`;
      const { data, error: fetchError } = await supabase
        .from('branches')
        .select('branch_number')
        .like('branch_number', `${prefix}%`);

      if (!fetchError && data) {
        // Extract sequence numbers and find the maximum
        const sequences = data
          .map(b => {
            const parts = b.branch_number.split('-');
            const seqStr = parts[parts.length - 1];
            const parsed = parseInt(seqStr, 10);
            return isNaN(parsed) ? 0 : parsed;
          });
        
        if (sequences.length > 0) {
          nextSequence = Math.max(...sequences) + 1;
        }
      }
    } else if (existingCount !== undefined) {
      nextSequence = existingCount + 1;
    }
  } catch (err) {
    console.warn('Supabase query failed, falling back to basic sequence generation', err);
    if (existingCount !== undefined) {
      nextSequence = existingCount + 1;
    }
  }

  const paddedSequence = String(nextSequence).padStart(3, '0');
  return `${normalizedBrand}-${normalizedRegion}-${paddedSequence}`;
}
