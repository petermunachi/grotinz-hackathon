import getImageUrl from "utils/getImageUrl";
import { extractIpfsHash } from "utils/helpers";

const FALLBACK = "/imgs/grotinz-logo.png";

function isBrokenHost(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "example.com" || host.endsWith(".example.com");
  } catch {
    return false;
  }
}

export function letterAvatar(name: string, index = 0): string {
  const bg = index % 2 === 0 ? "1d4ed8" : "b91c1c";
  const label = encodeURIComponent((name || "?").trim().replace(/\s+/g, " ") || "?");
  return `https://ui-avatars.com/api/?name=${label}&size=256&background=${bg}&color=fff&bold=true&format=png`;
}

/** Prefer on-chain image; replace dead example.com placeholders with letter avatars. */
export function resolveOpponentImageSrc(
  image: string | undefined | null,
  title: string | undefined | null,
  index = 0,
): string {
  const raw = (image || "").trim();
  if (!raw || isBrokenHost(raw)) {
    return letterAvatar(title || "?", index);
  }
  try {
    return getImageUrl(extractIpfsHash(raw).base32Url);
  } catch {
    return letterAvatar(title || "?", index);
  }
}

export const OPPONENT_IMAGE_FALLBACK = FALLBACK;
