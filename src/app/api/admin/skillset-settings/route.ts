import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { getSkillsetSettings, updateSkillsetSettings, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const settings = await getSkillsetSettings();
    return NextResponse.json(settings);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch skillset settings' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    await updateSkillsetSettings(data);
    revalidatePortfolio();
    await logAudit('UPDATE_SKILLSET_SETTINGS', auth.admin.username, ip, 'Updated skillset section display settings');
    return NextResponse.json({ success: true, settings: await getSkillsetSettings() });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update skillset settings' }, { status: 500 });
  }
}
