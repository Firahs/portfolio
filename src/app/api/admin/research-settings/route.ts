import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { findInvalidUrlField } from '@/lib/security';
import { getResearchSettings, updateResearchSettings, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const settings = await getResearchSettings();
    return NextResponse.json(settings);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch research settings' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    const invalidField = findInvalidUrlField(data, ['scholarUrl']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }
    await updateResearchSettings(data);
    revalidatePortfolio();
    await logAudit(
      'UPDATE_RESEARCH_SETTINGS',
      auth.admin.username,
      ip,
      `Updated Google Scholar & Research settings`
    );
    return NextResponse.json({ success: true, settings: await getResearchSettings() });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update research settings' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  return POST(req);
}
