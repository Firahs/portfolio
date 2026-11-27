import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * Revalidates the entire portfolio layout and subpages after any admin mutation
 * so changes made in /mr_m33k immediately reflect on the live frontend.
 */
export function revalidatePortfolio(): void {
  try {
    revalidateTag('public-data', { expire: 0 });
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/achievements');
    revalidatePath('/activities');
    revalidatePath('/blog');
    revalidatePath('/gallery');
  } catch {
    // Ignore revalidation errors outside Next.js request context
  }
}
