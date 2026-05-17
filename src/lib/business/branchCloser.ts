import { supabase } from '../supabase/client';
import { Branch } from '../../types';

/**
 * Closes an active branch in the system, setting its status to 'closed'
 * and assigning the closed_at timestamp.
 * 
 * @param branchId The UUID of the branch to close
 */
export async function closeBranch(branchId: string): Promise<{ success: boolean; data?: Branch; error?: string }> {
  try {
    const closedAt = new Date().toISOString();
    
    const { data, error } = await supabase
      .from('branches')
      .update({
        status: 'closed',
        closed_at: closedAt
      })
      .eq('id', branchId)
      .select('*, brands(*), regions(*)')
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data: data as Branch };
  } catch (err) {
    console.error('Failed to close branch:', err);
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

/**
 * Re-opens a closed branch, resetting its status to 'active'
 * and clearing the closed_at timestamp.
 * 
 * @param branchId The UUID of the branch to re-open
 */
export async function reopenBranch(branchId: string): Promise<{ success: boolean; data?: Branch; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('branches')
      .update({
        status: 'active',
        closed_at: null
      })
      .eq('id', branchId)
      .select('*, brands(*), regions(*)')
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data: data as Branch };
  } catch (err) {
    console.error('Failed to reopen branch:', err);
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}
