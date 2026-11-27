import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { getAdminSkills, createAdminSkill, updateAdminSkill, deleteAdminSkill, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const skills = await getAdminSkills();
    return NextResponse.json(skills);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch skill categories' }, { status: 500 });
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

    const id = await createAdminSkill(data);
    revalidatePortfolio();
    await logAudit('CREATE_SKILL_CATEGORY', auth.admin.username, ip, `Created skill category: ${data.name}`);
    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create skill category' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { id, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: 'Skill category ID is required' }, { status: 400 });

    await updateAdminSkill(id, data);
    revalidatePortfolio();
    await logAudit('UPDATE_SKILL_CATEGORY', auth.admin.username, ip, `Updated skill category ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update skill category' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Skill category ID is required' }, { status: 400 });

    await deleteAdminSkill(id);
    revalidatePortfolio();
    await logAudit('DELETE_SKILL_CATEGORY', auth.admin.username, ip, `Deleted skill category ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete skill category' }, { status: 500 });
  }
}
