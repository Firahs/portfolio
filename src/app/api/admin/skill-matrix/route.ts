import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import {
  getAdminSkillMatrixProfiles,
  createAdminSkillMatrixProfile,
  updateAdminSkillMatrixProfile,
  deleteAdminSkillMatrixProfile,
  logAudit,
} from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const profiles = await getAdminSkillMatrixProfiles();
    return NextResponse.json(profiles);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch skill matrix profiles' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.name) {
      return NextResponse.json({ error: 'Profile name is required' }, { status: 400 });
    }

    const id = await createAdminSkillMatrixProfile(data);
    revalidatePortfolio();
    await logAudit('CREATE_SKILL_MATRIX_PROFILE', auth.admin.username, ip, `Created matrix profile: ${data.name}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create skill matrix profile' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Profile ID is required' }, { status: 400 });

    await updateAdminSkillMatrixProfile(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_SKILL_MATRIX_PROFILE', auth.admin.username, ip, `Updated matrix profile ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update skill matrix profile' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Profile ID is required' }, { status: 400 });

    await deleteAdminSkillMatrixProfile(id);
    revalidatePortfolio();
    await logAudit('DELETE_SKILL_MATRIX_PROFILE', auth.admin.username, ip, `Deleted matrix profile ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete skill matrix profile' }, { status: 500 });
  }
}
