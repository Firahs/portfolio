import { NextRequest, NextResponse } from 'next/server';
import { createContactMessage, getDb, logAudit } from '@/lib/db';
import { getClientIp } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const ip = await getClientIp();

  try {
    // 1. Rate Limiting Check for contact form: max 5 messages per 30 minutes from single IP
    const db = await getDb();
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const countRow = await db.prepare(`
      SELECT count(*) as c FROM messages WHERE ip_address = ? AND created_at > ?
    `).get(ip, thirtyMinsAgo) as { c: number };

    if (countRow && countRow.c >= 5) {
      return NextResponse.json(
        { error: 'You have submitted too many messages. Please try again later.' },
        { status: 429 }
      );
    }

    const { name, email, subject, message, website_hp } = await req.json();

    // Honeypot check: silently succeed if automated bot filled the hidden field
    if (typeof website_hp === 'string' && website_hp.trim().length > 0) {
      return NextResponse.json({
        success: true,
        message: 'Your message has been sent successfully. Thank you!',
      });
    }

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    // Input length validation
    if (name.length > 80 || email.length > 100 || subject.length > 150 || message.length > 3000) {
      return NextResponse.json({ error: 'Input exceeds maximum allowed length.' }, { status: 400 });
    }

    // Strict email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    // XSS Sanitization: strip HTML tags
    const sanitize = (text: string) => text.replace(/<[^>]*>/g, '').trim();

    const cleanName = sanitize(name);
    const cleanEmail = sanitize(email);
    const cleanSubject = sanitize(subject);
    const cleanMessage = sanitize(message);

    const messageId = await createContactMessage({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      ip,
    });

    await logAudit('NEW_CONTACT_MESSAGE', cleanEmail, ip, `Received contact message: ${cleanSubject.slice(0, 40)}`);

    return NextResponse.json({
      success: true,
      messageId,
      message: 'Your message has been sent successfully. Thank you!',
    });
  } catch (err: any) {
    console.error('Contact submit error:', err);
    return NextResponse.json({ error: 'Failed to process contact message.' }, { status: 500 });
  }
}
