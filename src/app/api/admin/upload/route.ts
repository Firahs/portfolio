import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, getClientIp } from '@/lib/auth';
import { logAudit } from '@/lib/db';
import { isSafeSvgContent } from '@/lib/security';
import { put } from '@vercel/blob';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';

// Allowed MIME types & Extensions
const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.pdf', '.svg']);
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'image/svg+xml',
]);

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function verifyMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 8) return false;

  switch (ext) {
    case '.png':
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case '.jpg':
    case '.jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case '.gif':
      return buffer.subarray(0, 4).toString('ascii') === 'GIF8';
    case '.pdf':
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    case '.webp':
      return (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case '.svg': {
      const text = buffer.toString('utf-8');
      return isSafeSvgContent(text);
    }
    default:
      return false;
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) return auth.response;
  const ip = await getClientIp();

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File size exceeds maximum permitted limit (5MB)' },
        { status: 400 }
      );
    }

    const originalName = file.name || 'unnamed';
    const ext = path.extname(originalName).toLowerCase();

    // 1. Extension Allowlist Check
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      await logAudit('UPLOAD_BLOCKED', auth.admin.username, ip, `Disallowed file extension: ${ext}`);
      return NextResponse.json(
        { error: 'File type not allowed. Permitted types: PNG, JPG, WEBP, GIF, PDF, SVG' },
        { status: 400 }
      );
    }

    // 2. MIME Type Check
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      await logAudit('UPLOAD_BLOCKED', auth.admin.username, ip, `Disallowed MIME type: ${file.type}`);
      return NextResponse.json({ error: 'Invalid MIME type' }, { status: 400 });
    }

    // 3. Magic Bytes / File Signature Verification
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!verifyMagicBytes(buffer, ext)) {
      await logAudit('UPLOAD_BLOCKED_SIGNATURE', auth.admin.username, ip, `File signature mismatch for: ${originalName}`);
      return NextResponse.json(
        { error: 'Security validation failed: File content does not match expected signature' },
        { status: 400 }
      );
    }

    // 4. Safe Randomized Filename (prevents path traversal and execution overwrite)
    const randomName = `${crypto.randomUUID()}${ext}`;
    let publicUrl: string;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`uploads/${randomName}`, buffer, {
        access: 'public',
        contentType: file.type,
        addRandomSuffix: false,
      });
      publicUrl = blob.url;
    } else if (process.env.VERCEL) {
      return NextResponse.json(
        { error: 'Blob storage is not configured (missing BLOB_READ_WRITE_TOKEN)' },
        { status: 500 }
      );
    } else {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const targetPath = path.join(uploadDir, randomName);
      fs.writeFileSync(targetPath, buffer);
      publicUrl = `/uploads/${randomName}`;
    }

    await logAudit('FILE_UPLOADED', auth.admin.username, ip, `Uploaded file ${randomName} (${file.size} bytes)`);

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: randomName,
      size: file.size,
    });
  } catch (err: any) {
    console.error('File upload error:', err);
    return NextResponse.json({ error: 'File upload processing failed' }, { status: 500 });
  }
}
