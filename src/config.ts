/**
 * Base URL for media served from a separate static file host (videos and
 * other large assets). No trailing slash.
 *
 * The site does not render video yet. When a god's Markdown sets `video`,
 * that value is a path relative to this base, for example `gods/vali.mp4`.
 */
export const mediaBaseUrl = 'https://media.ligature.me';

export function mediaUrl(videoPath: string): string {
  const base = mediaBaseUrl.replace(/\/$/, '');
  const relative = videoPath.replace(/^\//, '');
  return `${base}/${relative}`;
}
