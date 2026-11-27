import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import {
  getAdminGalleryCategories,
  createAdminGalleryCategory,
  updateAdminGalleryCategory,
  deleteAdminGalleryCategory,
  logAudit,
} from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const cats = await getAdminGalleryCategories();
    return NextResponse.json(cats);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.name) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }

    const id = await createAdminGalleryCategory(data);
    revalidatePortfolio();
    await logAudit('CREATE_GALLERY_CATEGORY', auth.admin.username, ip, `Created category: ${data.name}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id || !data.name) {
      return NextResponse.json({ error: 'Category ID and name are required' }, { status: 400 });
    }

    await updateAdminGalleryCategory(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_GALLERY_CATEGORY', auth.admin.username, ip, `Updated category ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const reassignTo = searchParams.get('reassignTo') || 'Personal';
    if (!id) return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });

    await deleteAdminGalleryCategory(id, reassignTo);
    revalidatePortfolio();
    await logAudit('DELETE_GALLERY_CATEGORY', auth.admin.username, ip, `Deleted category ID: ${id}, photos reassigned to: ${reassignTo}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
