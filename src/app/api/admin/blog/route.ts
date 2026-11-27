import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { getAdminBlog, createAdminBlogPost, updateAdminBlogPost, deleteAdminBlogPost, logAudit } from '@/lib/db';

function validateExternalUrl(urlStr?: string): boolean {
  if (!urlStr || typeof urlStr !== 'string' || urlStr.trim() === '') return true;
  try {
    const parsed = new URL(urlStr.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const posts = await getAdminBlog();
    return NextResponse.json(posts);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch blog posts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const data = await req.json();
    if (!data.title || !data.title.trim()) {
      return NextResponse.json({ error: 'Article title is required' }, { status: 400 });
    }

    const externalUrl = data.external_url || data.externalUrl;
    if (externalUrl && !validateExternalUrl(externalUrl)) {
      return NextResponse.json({ error: 'Invalid External URL format. Must start with http:// or https://' }, { status: 400 });
    }

    const id = await createAdminBlogPost(data);
    revalidatePortfolio();
    await logAudit('CREATE_BLOG_POST', auth.admin.username, ip, `Created blog post: ${data.title}`);
    return NextResponse.json({ success: true, id });
  } catch {
    return NextResponse.json({ error: 'Failed to create blog post' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Blog post ID is required' }, { status: 400 });

    if (!data.title || !data.title.trim()) {
      return NextResponse.json({ error: 'Article title is required' }, { status: 400 });
    }

    const externalUrl = data.external_url || data.externalUrl;
    if (externalUrl && !validateExternalUrl(externalUrl)) {
      return NextResponse.json({ error: 'Invalid External URL format. Must start with http:// or https://' }, { status: 400 });
    }

    await updateAdminBlogPost(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_BLOG_POST', auth.admin.username, ip, `Updated blog post ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update blog post' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Blog post ID is required' }, { status: 400 });

    await deleteAdminBlogPost(id);
    revalidatePortfolio();
    await logAudit('DELETE_BLOG_POST', auth.admin.username, ip, `Deleted blog post ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete blog post' }, { status: 500 });
  }
}
