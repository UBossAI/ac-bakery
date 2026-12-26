import { photoUpload } from '../../config/order';

/** Scale so the longest side is at most `max`. Never enlarges. */
export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export class PhotoError extends Error {
  constructor(public reason: 'unreadable' | 'too-large') {
    super(reason);
  }
}

/** Resize and re-encode as JPEG in the browser. */
export async function compress(file: File): Promise<File> {
  // A browser that cannot decode the file (HEIC, mostly) rejects here.
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new PhotoError('unreadable');
  });
  const { width, height } = fitWithin(bitmap.width, bitmap.height, photoUpload.maxSidePx);
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#ffffff'; // transparent PNGs would otherwise turn black
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', photoUpload.quality),
  );
  if (!blob) throw new PhotoError('unreadable');
  if (blob.size > photoUpload.maxBytes) throw new PhotoError('too-large');
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}
