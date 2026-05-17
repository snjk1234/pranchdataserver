import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '../../../../lib/supabase/server';

const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return url && url !== 'https://your-project-id.supabase.co';
};

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET: Inspect single branch details
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    
    if (isSupabaseConfigured()) {
      const supabase = createServerSupabaseClient();
      const { data, error } = await supabase
        .from('branches')
        .select('*, brands(*), regions(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      return NextResponse.json({ success: true, data });
    }

    return NextResponse.json({ success: true, message: 'Offline mode' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// PATCH: Edit branch record
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = createServerSupabaseClient();
      const { data, error } = await supabase
        .from('branches')
        .update(body)
        .eq('id', id)
        .select('*, brands(*), regions(*)')
        .single();

      if (error) throw error;
      return NextResponse.json({ success: true, data });
    }

    return NextResponse.json({ success: true, message: 'Offline mode', data: body });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// DELETE: Remove branch record
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (isSupabaseConfigured()) {
      const supabase = createServerSupabaseClient();
      const { error } = await supabase
        .from('branches')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: true, message: 'Offline mode' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
