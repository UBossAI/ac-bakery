import type { Payload } from './payload';

/** POST as multipart/form-data. With no endpoint, log the order instead (stub mode). */
export async function submitOrder(
  endpoint: string,
  payload: Payload,
  photos: File[],
  honeypot: string,
): Promise<void> {
  if (honeypot) return; // a bot: look successful, send nothing

  if (!endpoint) {
    console.info(
      'Order form stub. Nothing was sent.',
      payload,
      photos.map(({ name, size }) => ({ name, size })),
    );
    return;
  }

  const body = new FormData();
  body.append('payload', JSON.stringify(payload));
  photos.forEach((photo, i) => body.append(`inspiration${i + 1}`, photo, photo.name));
  body.append('company', honeypot);

  const response = await fetch(endpoint, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Order endpoint answered ${response.status}`);
}
