import { cookies, headers } from 'next/headers';
import { verifySession, isIpRateLimited, recordLoginAttempt, logAudit } from './db';
import { NextResponse } from 'next/server';

export const COOKIE_NAME = 'admin_session';

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(COOKIE_NAME)?.value;
  if (!sessionToken) return null;

  const session = await verifySession(sessionToken);
  if (!session) return null;

  return session.user;
}

export async function requireAuth() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { error: 'Unauthorized: Authentication required' },
        { status: 401 }
      ),
    };
  }
  return { authorized: true as const, admin };
}

export async function getClientIp(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = headerList.get('x-real-ip');
  if (realIp) return realIp.trim();
  return '127.0.0.1';
}
