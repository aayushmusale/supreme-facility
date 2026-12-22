/**
 * Refresh pages after an admin publishes, edits or deletes content, so the change shows on the live site
 * within seconds instead of waiting for the next build. Does nothing outside a Next.js request (for example the
 * seed script), where there is no cache to refresh.
 *
 * The CMS config is also loaded by plain Node (payload CLI), so next/cache is imported only when needed.
 */
export async function refreshPaths(paths: string[]) {
  try {
    const { revalidatePath } = await import("next/cache");
    for (const path of paths) revalidatePath(path);
  } catch {
    /* not running inside Next.js */
  }
}
