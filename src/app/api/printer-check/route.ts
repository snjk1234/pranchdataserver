import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { printer_name } = body;

    if (!printer_name) {
      return NextResponse.json({ success: false, error: 'Printer name is required' }, { status: 400 });
    }

    const isOnline = Math.random() > 0.15; // 85% active chance
    
    return NextResponse.json({
      success: true,
      printer_name,
      status: isOnline ? 'online' : 'offline',
      latency_ms: isOnline ? Math.floor(Math.random() * 15) + 5 : null,
      paper_level: isOnline ? `${Math.floor(Math.random() * 30) + 70}%` : 'unknown',
      checked_at: new Date().toISOString()
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
