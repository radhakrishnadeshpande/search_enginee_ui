import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ message: 'Models endpoint' });
}

// Add other methods (POST, PUT, etc.) if needed