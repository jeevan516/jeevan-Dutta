/** Returns the exact https origin of the chat Worker, or null when unset or not a safe https URL. */
export function chatApiOrigin(chatApiUrl: string | undefined): string | null {
  if (!chatApiUrl) return null;
  try {
    const u = new URL(chatApiUrl.trim());
    return u.protocol === 'https:' ? u.origin : null;
  } catch {
    return null;
  }
}

// Content-Security-Policy for the published site (GitHub Pages cannot send headers, so it goes in a
// <meta> tag). Only production builds get it: the dev server injects inline scripts for hot reload.
// Allowed: our own files, Google Fonts, images over https, the FormSubmit contact endpoint and, when
// VITE_CHAT_API_URL is set, exactly the origin of the chat Worker.
export function buildCsp(chatApiUrl?: string): string {
  const chatOrigin = chatApiOrigin(chatApiUrl);
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    `connect-src 'self' https://formsubmit.co${chatOrigin ? ` ${chatOrigin}` : ''}`,
    "form-action 'self' https://formsubmit.co",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
}
