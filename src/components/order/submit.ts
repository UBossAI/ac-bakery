import type { Payload } from './payload';

/** The endpoint answers 403 when the Turnstile token does not pass. */
export class VerificationError extends Error {}

/** POST as multipart/form-data. With no endpoint, log the order instead (stub mode). */
export async function submitOrder(
  endpoint: string,
  payload: Payload,
  photos: File[],
  honeypot: string,
  token = '',
): Promise<void> {
  if (honeypot) return; // a bot: look successful, send nothing

  if (!endpoint) {
    console.info(
      'Order form stub. Nothing was sent.',
      payload,
      photos.map(({ name, size }) => ({ name, size })),
      token ? 'with a Turnstile token' : 'without a Turnstile token',
    );
    return;
  }

  const body = new FormData();
  body.append('payload', JSON.stringify(payload));
  photos.forEach((photo, i) => body.append(`inspiration${i + 1}`, photo, photo.name));
  body.append('company', honeypot);
  if (token) body.append('cf-turnstile-response', token);

  const response = await fetch(endpoint, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 403) throw new VerificationError('Verification failed');
  if (!response.ok) throw new Error(`Order endpoint answered ${response.status}`);
}
