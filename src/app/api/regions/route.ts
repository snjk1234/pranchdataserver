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
      const { data, error } = await supabase.from('regions').select('*').order('name');
      if (error) throw error;
      return NextResponse.json({ success: true, data });
    } else {
      return NextResponse.json({ success: true, data: [] });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
