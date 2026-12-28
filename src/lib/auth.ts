import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

/** `undefined` while loading, `null` when signed out. */
export function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  return session;
}

/** Only controls what is shown. The database rules are what actually protect data. */
export function useIsAdmin(userId: string | undefined) {
  const [result, setResult] = useState<{ userId: string; isAdmin: boolean }>();

  useEffect(() => {
    if (!userId) return;
    supabase.rpc("is_active_admin").then(({ data }) => {
      setResult({ userId, isAdmin: data === true });
    });
  }, [userId]);

  return result && result.userId === userId ? result.isAdmin : undefined;
}
