import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { getAdminMessages, markAdminMessageRead, deleteAdminMessage, logAudit } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const messages = await getAdminMessages();
    return NextResponse.json(messages);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;

  try {
    const { id, read } = await req.json();
    if (!id) return NextResponse.json({ error: 'Message ID is required' }, { status: 400 });

    await markAdminMessageRead(id, read !== false);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update message status' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Message ID is required' }, { status: 400 });

    await deleteAdminMessage(id);
    await logAudit('DELETE_MESSAGE', auth.admin.username, ip, `Deleted contact message ID: ${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 });
  }
}
