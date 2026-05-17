import { supabase } from '../supabase/client';

/**
 * Generates a unique printer name based on brand code.
 * Format: PRT-[BRAND_CODE]-[3-DIGIT-SEQUENCE]
 * Example: PRT-GB-005
 * 
 * @param brandCode e.g., 'GB'
 * @param existingCount Optional count of existing branches for this brand
 */
export async function generatePrinterName(
  brandCode: string,
  existingCount?: number
): Promise<string> {
  const normalizedBrand = brandCode.trim().toUpperCase();
  let nextSequence = 1;

  try {
    const prefix = `PRT-${normalizedBrand}-`;
    const { data, error } = await supabase
      .from('branches')
      .select('printer_name')
      .like('printer_name', `${prefix}%`);

    if (!error && data) {
      const sequences = data
        .map(b => {
          const parts = b.printer_name.split('-');
          const seqStr = parts[parts.length - 1];
          const parsed = parseInt(seqStr, 10);
          return isNaN(parsed) ? 0 : parsed;
        });

      if (sequences.length > 0) {
        nextSequence = Math.max(...sequences) + 1;
      }
    } else if (existingCount !== undefined) {
      nextSequence = existingCount + 1;
    }
  } catch (err) {
    console.warn('Supabase query failed for printer generation, falling back', err);
    if (existingCount !== undefined) {
      nextSequence = existingCount + 1;
    }
  }

  const paddedSequence = String(nextSequence).padStart(3, '0');
  return `PRT-${normalizedBrand}-${paddedSequence}`;
}
