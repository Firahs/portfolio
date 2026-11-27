import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { revalidatePortfolio } from '@/lib/revalidate';
import { getAdminTechStack, updateAdminTechStack, getAdminCurrentlyExploring, updateAdminCurrentlyExploring, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const techStack = await getAdminTechStack();
    const currentlyExploring = await getAdminCurrentlyExploring();
    return NextResponse.json({ techStack, currentlyExploring });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch tech stack' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { techStack, currentlyExploring } = await req.json();

    if (Array.isArray(techStack)) {
      await updateAdminTechStack(techStack);
    }
    if (Array.isArray(currentlyExploring)) {
      await updateAdminCurrentlyExploring(currentlyExploring);
    }

    revalidatePortfolio();
    await logAudit('UPDATE_TECH_STACK', auth.admin.username, ip, 'Updated tech stack and currently exploring items');
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update tech stack' }, { status: 500 });
  }
}
