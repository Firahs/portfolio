import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { findInvalidUrlField } from '@/lib/security';
import { getAdminAchievements, createAdminAchievement, updateAdminAchievement, deleteAdminAchievement, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const achs = await getAdminAchievements();
    return NextResponse.json(achs);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch achievements' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.title || !data.organization) {
      return NextResponse.json({ error: 'Title and organization are required' }, { status: 400 });
    }
    const invalidField = findInvalidUrlField(data, ['certificate_url', 'image_url']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    const id = await createAdminAchievement(data);
    revalidatePortfolio();
    await logAudit('CREATE_ACHIEVEMENT', auth.admin.username, ip, `Created achievement: ${data.title}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create achievement' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Achievement ID is required' }, { status: 400 });
    const invalidField = findInvalidUrlField(data, ['certificate_url', 'image_url']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    await updateAdminAchievement(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_ACHIEVEMENT', auth.admin.username, ip, `Updated achievement ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update achievement' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Achievement ID is required' }, { status: 400 });

    await deleteAdminAchievement(id);
    revalidatePortfolio();
    await logAudit('DELETE_ACHIEVEMENT', auth.admin.username, ip, `Deleted achievement ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete achievement' }, { status: 500 });
  }
}
