import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '../../../lib/supabase/server';

const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return url && url !== 'https://your-project-id.supabase.co';
};

export async function GET() {
  try {
    if (isSupabaseConfigured()) {
      const supabase = createServerSupabaseClient();
      const { data: branches, error: err1 } = await supabase.from('branches').select('*');
      const { data: brands, error: err2 } = await supabase.from('brands').select('*');
      const { data: regions, error: err3 } = await supabase.from('regions').select('*');

      if (err1 || err2 || err3) {
        throw new Error(err1?.message || err2?.message || err3?.message);
      }

      const totalBranches = branches?.length || 0;
      const activeBranches = branches?.filter(b => b.status === 'active').length || 0;
      const closedBranches = totalBranches - activeBranches;

      return NextResponse.json({
        success: true,
        stats: {
          totalBranches,
          activeBranches,
          closedBranches,
          totalBrands: brands?.length || 0,
          totalRegions: regions?.length || 0
        }
      });
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalBranches: 0,
        activeBranches: 0,
        closedBranches: 0,
        totalBrands: 0,
        totalRegions: 0
      }
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
