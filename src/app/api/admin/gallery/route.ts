import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import {
  getAdminGallery,
  createAdminGallery,
  updateAdminGallery,
  deleteAdminGallery,
  bulkDeleteAdminGallery,
  logAudit,
} from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const gallery = await getAdminGallery();
    return NextResponse.json(gallery);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch gallery items' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.title || !data.src) {
      return NextResponse.json({ error: 'Title and image source are required' }, { status: 400 });
    }

    const id = await createAdminGallery(data);
    revalidatePortfolio();
    await logAudit('CREATE_GALLERY_ITEM', auth.admin.username, ip, `Added gallery item: ${data.title}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to add gallery item' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Gallery item ID is required' }, { status: 400 });

    await updateAdminGallery(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_GALLERY_ITEM', auth.admin.username, ip, `Updated gallery item ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update gallery item' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    // Check for bulk delete in request body
    if (!id) {
      try {
        const body = await req.json();
        if (Array.isArray(body.ids) && body.ids.length > 0) {
          await bulkDeleteAdminGallery(body.ids);
          revalidatePortfolio();
    await logAudit('BULK_DELETE_GALLERY', auth.admin.username, ip, `Deleted ${body.ids.length} gallery items`);
          return NextResponse.json({ success: true, count: body.ids.length });
        }
      } catch {}
      return NextResponse.json({ error: 'Gallery ID or IDs are required' }, { status: 400 });
    }

    await deleteAdminGallery(id);
    revalidatePortfolio();
    await logAudit('DELETE_GALLERY_ITEM', auth.admin.username, ip, `Deleted gallery item ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete gallery item' }, { status: 500 });
  }
}
