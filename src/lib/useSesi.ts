import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export function useSesi() {
  const [sesi, setSesi] = useState<Session | null>(null);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesi(data.session);
      setSiap(true);
    });
    const { data: langganan } = supabase.auth.onAuthStateChange((_event, s) => {
      setSesi(s);
    });
    return () => langganan.subscription.unsubscribe();
  }, []);

  return { sesi, siap };
}