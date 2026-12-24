import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const PHOTOS = fileURLToPath(new URL('../photos', import.meta.url));

// Matches each moment to its file in the photos folder. The extension and capitals don't have to match.
// Moments without a file are dropped, or kept with an empty photo when `placeholders` is on.
export async function withPhotos(data, { placeholders = false } = {}) {
  const base = (name) => name.replace(/\.[^.]+$/, '').toLowerCase();
  const files = (await readdir(PHOTOS).catch(() => [])).filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f));
  const find = (name) => name && files.find((f) => base(f) === base(name));

  // The talent tiles swap their drawings for photos only when all of them have one.
  // Moments then leaves those photos out, so none shows twice.
  const swap = data.talents.every((t) => find(t.photo));
  const talents = data.talents.map((t) => ({ ...t, photo: swap ? find(t.photo) : '' }));
  const used = swap ? talents.map((t) => t.photo) : [];

  const moments = (data.moments || []).filter((m) => !used.includes(find(m.photo))).flatMap((m) => {
    const file = find(m.photo);
    return file || placeholders ? [{ ...m, photo: file || '' }] : [];
  });
  // The intro photo: any file called portrait. A transparent PNG looks best.
  const portrait = files.find((f) => base(f) === 'portrait') || (placeholders ? 'missing' : '');
  return { ...data, talents, moments, portrait };
}
