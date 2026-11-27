import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { generateMfaSecret, verifyTotpToken, setMfaStatus, logAudit, getDb } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  // Generate a new temporary TOTP secret
  const { secret, uri } = generateMfaSecret(auth.admin.username);

  return NextResponse.json({
    secret,
    uri,
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(uri)}`,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  const ip = await getClientIp();

  try {
    const { action, secret, token } = await req.json();

    if (action === 'enable') {
      if (!secret || !token) {
        return NextResponse.json({ error: 'Secret and verification token are required' }, { status: 400 });
      }

      const isValid = verifyTotpToken(secret, token);
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid verification token' }, { status: 400 });
      }

      await setMfaStatus(auth.admin.id, true, secret);
      await logAudit('MFA_ENABLED', auth.admin.username, ip, 'Two-Factor Authentication activated');

      return NextResponse.json({ success: true, message: 'MFA enabled successfully' });
    } else if (action === 'disable') {
      await setMfaStatus(auth.admin.id, false);
      await logAudit('MFA_DISABLED', auth.admin.username, ip, 'Two-Factor Authentication disabled');

      return NextResponse.json({ success: true, message: 'MFA disabled' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    console.error('MFA error:', err);
    return NextResponse.json({ error: 'Failed to process MFA request' }, { status: 500 });
  }
}
