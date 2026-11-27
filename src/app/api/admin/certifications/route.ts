import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { findInvalidUrlField } from '@/lib/security';
import { getAdminCertifications, createAdminCertification, updateAdminCertification, deleteAdminCertification, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const certs = await getAdminCertifications();
    return NextResponse.json(certs);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch certifications' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.name || !data.organization) {
      return NextResponse.json({ error: 'Name and organization are required' }, { status: 400 });
    }
    const invalidField = findInvalidUrlField(data, ['credential_url', 'image_url', 'org_logo']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    const id = await createAdminCertification(data);
    revalidatePortfolio();
    await logAudit('CREATE_CERTIFICATION', auth.admin.username, ip, `Added certification: ${data.name}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create certification' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Certification ID is required' }, { status: 400 });
    const invalidField = findInvalidUrlField(data, ['credential_url', 'image_url', 'org_logo']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    await updateAdminCertification(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_CERTIFICATION', auth.admin.username, ip, `Updated certification ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update certification' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Certification ID is required' }, { status: 400 });

    await deleteAdminCertification(id);
    revalidatePortfolio();
    await logAudit('DELETE_CERTIFICATION', auth.admin.username, ip, `Deleted certification ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete certification' }, { status: 500 });
  }
}
