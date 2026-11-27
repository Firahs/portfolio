import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { getAdminStats, updateAdminStats, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const stats = await getAdminStats();
    return NextResponse.json(stats);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch statistics' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { stats } = await req.json();
    if (!Array.isArray(stats)) {
      return NextResponse.json({ error: 'Stats array is required' }, { status: 400 });
    }

    await updateAdminStats(stats);
    revalidatePortfolio();
    await logAudit('UPDATE_STATS', auth.admin.username, ip, 'Updated portfolio statistics');
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update statistics' }, { status: 500 });
  }
}
