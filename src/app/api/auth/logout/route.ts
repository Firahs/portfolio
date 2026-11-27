import { NextRequest, NextResponse } from 'next/server';
import { deleteSession, logAudit } from '@/lib/db';
import { COOKIE_NAME, getCurrentAdmin, getClientIp } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  const ip = await getClientIp();
  const admin = await getCurrentAdmin();
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(COOKIE_NAME)?.value;

  if (sessionToken) {
    await deleteSession(sessionToken);
  }

  if (admin) {
    await logAudit('LOGOUT', admin.username, ip, 'Admin logged out');
  }

  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });

  response.cookies.set({
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });

  return response;
}
