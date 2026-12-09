import { isProduction } from "./helpers";

export default function getImageUrl(url: string, localAsset?: boolean): string {
  if (localAsset && isProduction) {
    return `${window.location.origin}${url}`;
  }
  return url;
}
