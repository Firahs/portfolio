import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { findInvalidUrlField } from '@/lib/security';
import { getAdminActivities, createAdminActivity, updateAdminActivity, deleteAdminActivity, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const acts = await getAdminActivities();
    return NextResponse.json(acts);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.title || !data.organization || !data.role) {
      return NextResponse.json({ error: 'Title, organization, and role are required' }, { status: 400 });
    }
    const invalidField = findInvalidUrlField(data, ['website_url', 'image_url']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    const id = await createAdminActivity(data);
    revalidatePortfolio();
    await logAudit('CREATE_ACTIVITY', auth.admin.username, ip, `Created activity: ${data.title}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Activity ID is required' }, { status: 400 });
    const invalidField = findInvalidUrlField(data, ['website_url', 'image_url']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    await updateAdminActivity(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_ACTIVITY', auth.admin.username, ip, `Updated activity ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update activity' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Activity ID is required' }, { status: 400 });

    await deleteAdminActivity(id);
    revalidatePortfolio();
    await logAudit('DELETE_ACTIVITY', auth.admin.username, ip, `Deleted activity ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete activity' }, { status: 500 });
  }
}
