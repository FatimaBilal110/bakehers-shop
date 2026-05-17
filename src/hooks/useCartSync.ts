import { useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/store/cart";
import { supabase } from "@/integrations/supabase/client";

/**
 * Syncs cart with Supabase when logged in.
 * - On login: merges remote cart into local, then pushes merged.
 * - On change while logged in: debounced upsert to remote.
 */
export function useCartSync() {
  const { user } = useAuth();
  const items = useCart((s) => s.items);
  const lastUserId = useRef<string | null>(null);
  const hydrated = useRef(false);
  const timer = useRef<number | null>(null);

  // On login: hydrate from remote and merge
  useEffect(() => {
    if (!user) {
      lastUserId.current = null;
      hydrated.current = false;
      return;
    }
    if (lastUserId.current === user.id) return;
    lastUserId.current = user.id;
    hydrated.current = false;

    (async () => {
      const { data } = await supabase
        .from("carts")
        .select("items")
        .eq("user_id", user.id)
        .maybeSingle();

      const remote = (data?.items as any[]) ?? [];
      const local = useCart.getState().items;
      // merge by id, sum qty
      const map = new Map<string, any>();
      [...remote, ...local].forEach((it) => {
        const ex = map.get(it.id);
        if (ex) ex.qty = (ex.qty ?? 1) + (it.qty ?? 1);
        else map.set(it.id, { ...it });
      });
      useCart.setState({ items: Array.from(map.values()) });
      hydrated.current = true;
    })();
  }, [user]);

  // On items change: push to remote
  useEffect(() => {
    if (!user || !hydrated.current) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      supabase.from("carts").upsert(
        { user_id: user.id, items: items as any, updated_at: new Date().toISOString() },
        { onConflict: "user_id" }
      ).then(() => {});
    }, 500);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [items, user]);
}
