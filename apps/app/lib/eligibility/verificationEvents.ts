export type ConcordiumNetwork = "testnet" | "mainnet";

export type ConcordiumSdkEventDetail = {
  type: string;
  data?: unknown;
};

/** Must match `@concordium/verification-web-ui` CustomEvent name (`sdk` / scan modal). */
const EVENT_NAME = "verification-web-ui-event";

export function subscribeConcordiumSdkEvents(
  handler: (detail: ConcordiumSdkEventDetail) => void,
): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const listener = (event: Event) => {
    const custom = event as CustomEvent<ConcordiumSdkEventDetail>;
    if (custom.detail?.type) {
      handler(custom.detail);
    }
  };

  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}