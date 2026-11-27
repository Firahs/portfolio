import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { findInvalidUrlField } from '@/lib/security';
import { getAdminResearch, createAdminResearch, updateAdminResearch, deleteAdminResearch, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const items = await getAdminResearch();
    return NextResponse.json(items);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch research items' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.title || !data.abstract) {
      return NextResponse.json({ error: 'Title and abstract are required' }, { status: 400 });
    }
    const invalidField = findInvalidUrlField(data, ['paper_url', 'pdf_url', 'github_url', 'thumbnail_url']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    const id = await createAdminResearch(data);
    revalidatePortfolio();
    await logAudit('CREATE_RESEARCH', auth.admin.username, ip, `Created research publication: ${data.title}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create research' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Research ID is required' }, { status: 400 });
    const invalidField = findInvalidUrlField(data, ['paper_url', 'pdf_url', 'github_url', 'thumbnail_url']);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }

    await updateAdminResearch(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_RESEARCH', auth.admin.username, ip, `Updated research ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update research' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Research ID is required' }, { status: 400 });

    await deleteAdminResearch(id);
    revalidatePortfolio();
    await logAudit('DELETE_RESEARCH', auth.admin.username, ip, `Deleted research ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete research' }, { status: 500 });
  }
}
