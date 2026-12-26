/** Placeholder hooks. Nothing is sent unless PUBLIC_MONITORING_ENDPOINT is set. */
type Props = Record<string, string | number | boolean>;

function send(body: object): void {
  const endpoint = import.meta.env.PUBLIC_MONITORING_ENDPOINT;
  if (!endpoint || typeof navigator === 'undefined') return;
  navigator.sendBeacon(endpoint, JSON.stringify(body));
}

export function trackEvent(name: string, props: Props = {}): void {
  send({ type: 'event', name, props });
}

export function reportError(error: unknown, context: Props = {}): void {
  send({ type: 'error', message: error instanceof Error ? error.message : String(error), context });
}
