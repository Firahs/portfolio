import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import {
  getAdminPublications,
  createAdminPublication,
  updateAdminPublication,
  deleteAdminPublication,
  logAudit,
} from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const items = await getAdminPublications();
    return NextResponse.json(items);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch publications' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.title || !data.authors || !data.journal_conference) {
      return NextResponse.json(
        { error: 'Paper title, authors, and journal/conference are required' },
        { status: 400 }
      );
    }

    const id = await createAdminPublication(data);
    await logAudit('CREATE_PUBLICATION', auth.admin.username, ip, `Created publication: ${data.title}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create publication' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Publication ID is required' }, { status: 400 });

    await updateAdminPublication(id, data);
    await logAudit('UPDATE_PUBLICATION', auth.admin.username, ip, `Updated publication ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update publication' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Publication ID is required' }, { status: 400 });

    await deleteAdminPublication(id);
    await logAudit('DELETE_PUBLICATION', auth.admin.username, ip, `Deleted publication ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete publication' }, { status: 500 });
  }
}
