/** Only same-site paths may be used as a redirect target. */
export function safePath(next: string | null | undefined, fallback = "/dashboard"): string {
  return next && /^\/(?![\/\\])[^\\\u0000-\u001f]*$/.test(next) ? next : fallback;
}
