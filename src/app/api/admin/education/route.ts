import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { findInvalidUrlField } from '@/lib/security';
import { getAdminEducation, createAdminEducation, updateAdminEducation, deleteAdminEducation, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const records = await getAdminEducation();
    return NextResponse.json(records);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch education records' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.degree || !data.institution) {
      return NextResponse.json({ error: 'Degree and institution are required' }, { status: 400 });
    }
    const invalidField = findInvalidUrlField(data, ['logo', 'website']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    const id = await createAdminEducation(data);
    revalidatePortfolio();
    await logAudit('CREATE_EDUCATION', auth.admin.username, ip, `Added education record: ${data.degree}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create education record' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Education ID is required' }, { status: 400 });
    const invalidField = findInvalidUrlField(data, ['logo', 'website']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    await updateAdminEducation(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_EDUCATION', auth.admin.username, ip, `Updated education ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update education record' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Education ID is required' }, { status: 400 });

    await deleteAdminEducation(id);
    revalidatePortfolio();
    await logAudit('DELETE_EDUCATION', auth.admin.username, ip, `Deleted education ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete education record' }, { status: 500 });
  }
}
