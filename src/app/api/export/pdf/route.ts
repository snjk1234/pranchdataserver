import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'PDF reports are processed client-side via jsPDF for optimal loading and custom formatting.'
  });
}
