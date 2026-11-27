/**
 * Security validation and sanitization utilities.
 */

/**
 * Validates that a URL is safe for storage and rendering in href/src attributes.
 * Allows http://, https://, mailto:, and safe relative paths starting with '/'.
 * Blocks javascript:, data:, vbscript:, and protocol-relative '//' tricks.
 */
export function isSafeUrl(url?: unknown, allowRelative = true): boolean {
  if (url === undefined || url === null || url === '') return true;
  if (typeof url !== 'string') return false;

  const trimmed = url.trim();
  if (!trimmed) return true;

  // Allow safe relative paths (e.g. /uploads/..., /images/..., /cv/...)
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

/**
 * Validates all specified URL fields on an input payload.
 * Returns the first invalid field name, or null if all are valid.
 */
export function findInvalidUrlField(
  data: Record<string, unknown>,
  fields: string[],
  allowRelative = true
): string | null {
  for (const field of fields) {
    if (field in data && !isSafeUrl(data[field], allowRelative)) {
      return field;
    }
  }
  return null;
}

/**
 * Checks whether an SVG buffer contains potentially dangerous executable constructs.
 * Returns true if the SVG is safe, false if dangerous constructs are detected.
 */
export function isSafeSvgContent(svgText: string): boolean {
  const lower = svgText.toLowerCase();
  if (!lower.includes('<svg')) return false;

  const dangerousPatterns = [
    /<script[\s>]/i,
    /<foreignobject[\s>]/i,
    /<iframe[\s>]/i,
    /<object[\s>]/i,
    /<embed[\s>]/i,
    /<meta[\s>]/i,
    /<base[\s>]/i,
    /\son[a-z]+\s*=/i,
    /javascript\s*:/i,
    /vbscript\s*:/i,
    /data\s*:\s*text\/html/i,
  ];

  return !dangerousPatterns.some((pattern) => pattern.test(svgText));
}
