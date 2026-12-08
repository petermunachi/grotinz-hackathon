import { useEffect, useState } from "react";
import { fetchResolverReceipt } from "lib/resolver/fetchReceipt";
import type { ResolverReceipt } from "lib/resolver/types";

export function useResolverReceipt(vmId: string | undefined | null): {
  receipt: ResolverReceipt | null;
  loading: boolean;
} {
  const [receipt, setReceipt] = useState<ResolverReceipt | null>(null);
  const [loading, setLoading] = useState(false);
  const baseUrl = process.env.NEXT_PUBLIC_RESOLVER_AGENT_URL ?? "";

  useEffect(() => {
    if (!vmId || !baseUrl) {
      setReceipt(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchResolverReceipt(baseUrl, String(vmId)).then((r) => {
      if (!cancelled) {
        setReceipt(r);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [vmId, baseUrl]);

  return { receipt, loading };
}
