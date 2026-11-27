import { NextRequest, NextResponse } from 'next/server';
import { getDb, isIpRateLimited, recordLoginAttempt, createSession, logAudit, verifyTotpToken } from '@/lib/db';
import { getClientIp, COOKIE_NAME } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  const ip = await getClientIp();

  // 1. Rate Limiting Check (OWASP A07: Identification and Authentication Failures)
  if (await isIpRateLimited(ip)) {
    await logAudit('LOGIN_BLOCKED_RATELIMIT', 'anonymous', ip, 'IP temporarily locked out due to multiple failed login attempts');
    return NextResponse.json(
      { error: 'Too many failed login attempts. Please try again after 15 minutes.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const { username, password, mfaCode } = body;

    if (!username || !password || typeof username !== 'string' || typeof password !== 'string') {
      await recordLoginAttempt(ip, false);
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 400 });
    }

    // Server-side input length sanitization
    if (username.length > 100 || password.length > 200) {
      await recordLoginAttempt(ip, false);
      return NextResponse.json({ error: 'Invalid credentials length' }, { status: 400 });
    }

    const db = await getDb();
    const user = await db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username.trim()) as any;

    if (!user) {
      await recordLoginAttempt(ip, false);
      await logAudit('LOGIN_FAILED', username, ip, 'Invalid username');
      // Uniform generic error to prevent username enumeration
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // 2. Cryptographic Password Verification
    const passwordMatch = bcrypt.compareSync(password, user.password_hash);
    if (!passwordMatch) {
      await recordLoginAttempt(ip, false);
      await logAudit('LOGIN_FAILED', username, ip, 'Invalid password');
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // 3. Optional TOTP MFA verification
    if (user.mfa_enabled) {
      if (!mfaCode) {
        return NextResponse.json(
          { error: 'MFA_REQUIRED', message: 'Two-Factor Authentication code required' },
          { status: 403 }
        );
      }
      const isMfaValid = verifyTotpToken(user.mfa_secret, mfaCode);
      if (!isMfaValid) {
        await recordLoginAttempt(ip, false);
        await logAudit('LOGIN_FAILED_MFA', username, ip, 'Invalid MFA code provided');
        return NextResponse.json({ error: 'Invalid MFA verification code' }, { status: 401 });
      }
    }

    // 4. Success — Record, regenerate session and set HttpOnly SameSite cookie
    await recordLoginAttempt(ip, true);
    const userAgent = req.headers.get('user-agent') || 'unknown';
    const sessionId = await createSession(user.id, ip, userAgent);

    await logAudit('LOGIN_SUCCESS', username, ip, 'Admin successfully authenticated');

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        mfa_enabled: Boolean(user.mfa_enabled),
      },
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: sessionId,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 24 * 60 * 60, // 24 hours
    });

    return response;
  } catch (err: any) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'An unexpected authentication error occurred.' }, { status: 500 });
  }
}
