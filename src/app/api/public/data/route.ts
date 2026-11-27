import { NextResponse } from 'next/server';
import { getPublicData } from '@/lib/db';

export async function GET() {
  try {
    const data = getPublicData();
    const response = NextResponse.json(data);

    // Cache header: allow stale-while-revalidate for snappy performance
    response.headers.set('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=59');
    return response;
  } catch (err: any) {
    console.error('Error fetching public portfolio data:', err);
    return NextResponse.json({ error: 'Failed to retrieve portfolio data' }, { status: 500 });
  }
}
