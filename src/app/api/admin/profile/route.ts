import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { getFullAdminProfile, updateAdminProfile, logAudit } from '@/lib/db';
import { revalidatePortfolio } from '@/lib/revalidate';
import { findInvalidUrlField } from '@/lib/security';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const profile = await getFullAdminProfile();
    return NextResponse.json(profile);
  } catch (err: any) {
    console.error('Error fetching admin profile:', err);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  const ip = await getClientIp();

  try {
    const data = await req.json();
    const invalidField = findInvalidUrlField(data, [
      'github',
      'linkedin',
      'tryhackme',
      'website',
      'cv_url',
      'portrait',
    ]);
    if (invalidField) {
      return NextResponse.json({ error: `Invalid URL scheme in field: ${invalidField}` }, { status: 400 });
    }
    await updateAdminProfile(data);
    revalidatePortfolio();
    await logAudit('PROFILE_UPDATED', auth.admin.username, ip, `Updated portfolio profile for ${data.name}`);

    return NextResponse.json({ success: true, message: 'Profile updated successfully' });
  } catch (err: any) {
    console.error('Error updating admin profile:', err);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
