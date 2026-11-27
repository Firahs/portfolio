import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getAdminOverview } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const data = await getAdminOverview();
    return NextResponse.json(data);
  } catch (err: any) {
    console.error('Error fetching admin overview:', err);
    return NextResponse.json({ error: 'Failed to load overview data' }, { status: 500 });
  }
}
