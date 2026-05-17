import { supabase } from '../supabase/client';

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  fields: {
    branch_name?: boolean;
    branch_number?: boolean;
    printer_name?: boolean;
    serial_number?: boolean;
  };
}

/**
 * Checks if key unique fields are already taken in the database.
 * Useful before inserting or updating records.
 */
export async function checkDuplicates(params: {
  branch_name: string;
  branch_number?: string;
  printer_name?: string;
  serial_number?: string;
  excludeId?: string;
}): Promise<DuplicateCheckResult> {
  const { branch_name, branch_number, printer_name, serial_number, excludeId } = params;
  
  const result: DuplicateCheckResult = {
    isDuplicate: false,
    fields: {
      branch_name: false,
      branch_number: false,
      printer_name: false,
      serial_number: false,
    }
  };

  try {
    let query = supabase.from('branches').select('id, branch_name, branch_number, printer_name, serial_number');
    
    // Perform checking
    const { data, error } = await query;
    if (error || !data) {
      return result;
    }

    // Filter out the branch we are editing, if any
    const records = excludeId 
      ? data.filter(item => item.id !== excludeId)
      : data;

    for (const record of records) {
      if (record.branch_name.trim().toLowerCase() === branch_name.trim().toLowerCase()) {
        result.fields.branch_name = true;
        result.isDuplicate = true;
      }
      if (branch_number && record.branch_number.trim().toLowerCase() === branch_number.trim().toLowerCase()) {
        result.fields.branch_number = true;
        result.isDuplicate = true;
      }
      if (printer_name && record.printer_name.trim().toLowerCase() === printer_name.trim().toLowerCase()) {
        result.fields.printer_name = true;
        result.isDuplicate = true;
      }
      if (serial_number && record.serial_number.trim().toLowerCase() === serial_number.trim().toLowerCase()) {
        result.fields.serial_number = true;
        result.isDuplicate = true;
      }
    }
  } catch (err) {
    console.error('Error checking duplicates in Supabase', err);
  }

  return result;
}
