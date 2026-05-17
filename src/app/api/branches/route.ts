import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '../../../lib/supabase/server';

const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return url && url !== 'https://your-project-id.supabase.co';
};

// GET: Fetch all branches
export async function GET() {
  try {
    if (isSupabaseConfigured()) {
      const supabase = createServerSupabaseClient();
      const { data, error } = await supabase
        .from('branches')
        .select('*, brands(*), regions(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return NextResponse.json({ success: true, data });
    } else {
      // Return dummy success block
      return NextResponse.json({ 
        success: true, 
        message: 'Running in local storage fallback mode.',
        data: [] 
      });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// POST: Add new branch
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { branch_name, branch_number, brand_id, region_id, printer_name, serial_number } = body;

    if (!branch_name || !brand_id || !region_id) {
      return NextResponse.json({ success: false, error: 'Missing required parameters' }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = createServerSupabaseClient();
      
      const newPayload = {
        branch_name,
        branch_number,
        brand_id,
        region_id,
        printer_name,
        serial_number,
        status: 'active'
      };

      const { data, error } = await supabase
        .from('branches')
        .insert(newPayload)
        .select('*, brands(*), regions(*)')
        .single();

      if (error) throw error;
      return NextResponse.json({ success: true, data });
    } else {
      return NextResponse.json({
        success: true,
        message: 'Saved to client storage in offline mode.',
        data: { id: 'api_mock_' + Math.random().toString(36).substr(2, 9), ...body }
      });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
