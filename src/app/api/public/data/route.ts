import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getPublicData } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const data = await getPublicData();
    return NextResponse.json(data);
  } catch (err: any) {
    console.error('Error fetching portfolio data:', err);
    return NextResponse.json({ error: 'Failed to retrieve portfolio data' }, { status: 500 });
  }
}
