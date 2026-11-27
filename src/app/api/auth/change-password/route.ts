import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp, COOKIE_NAME } from '@/lib/auth';
import { cookies } from 'next/headers';
import { getDb, updateAdminPassword, logAudit } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  const ip = await getClientIp();

  try {
    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Current password and new password are required' }, { status: 400 });
    }

    if (newPassword.length < 10) {
      return NextResponse.json({ error: 'New password must be at least 10 characters long' }, { status: 400 });
    }

    const db = await getDb();
    const user = await db.prepare('SELECT * FROM admin_users WHERE id = ?').get(auth.admin.id) as any;
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const matches = bcrypt.compareSync(currentPassword, user.password_hash);
    if (!matches) {
      await logAudit('PASSWORD_CHANGE_FAILED', auth.admin.username, ip, 'Invalid current password');
      return NextResponse.json({ error: 'Incorrect current password' }, { status: 400 });
    }

    const cookieStore = await cookies();
    const currentSessionId = cookieStore.get(COOKIE_NAME)?.value;
    await updateAdminPassword(auth.admin.id, newPassword, currentSessionId);
    await logAudit('PASSWORD_CHANGED', auth.admin.username, ip, 'Password updated successfully');

    return NextResponse.json({ success: true, message: 'Password updated successfully' });
  } catch (err: any) {
    console.error('Password change error:', err);
    return NextResponse.json({ error: 'Failed to change password' }, { status: 500 });
  }
}
