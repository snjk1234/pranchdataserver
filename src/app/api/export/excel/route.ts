import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'Excel reports are processed client-side via SheetJS for optimal performance and instant streaming.'
  });
}
