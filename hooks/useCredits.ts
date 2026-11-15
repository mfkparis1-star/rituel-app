import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  addCredits as addCreditsUtil,
  CreditOpResult,
  getCreditBalance,
  spendCredit as spendCreditUtil,
} from '../utils/credits';

/**
 * useCredits — reactive credit balance hook.
 *
 * Phase 12: balance + loading + refresh.
 * Optional spend()/add() helpers wrap utils/credits.ts and refresh state.
 */
export function useCredits() {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const activeUser = useRef<string | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async (uid?: string) => {
    const id = uid ?? activeUser.current;
    if (id !== activeUser.current) return;
    const request = ++requestId.current;
    try {
      const next = await getCreditBalance(id ?? undefined);
      if (request === requestId.current) setBalance(next);
    } finally {
      if (request === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id ?? null;
      if (id !== activeUser.current) {
        requestId.current += 1;
        activeUser.current = id;
        setUserId(id);
        setBalance(0);
        setLoading(true);
      }
      // Query after the auth callback releases Supabase's auth lock.
      setTimeout(() => {
        if (id === activeUser.current) void refresh();
      }, 0);
    });

    return () => {
      requestId.current += 1;
      activeUser.current = null;
      listener.subscription.unsubscribe();
    };
  }, [refresh]);

  const spend = useCallback(
    async (amount: number = 1): Promise<CreditOpResult> => {
      if (!userId || activeUser.current !== userId) return { ok: false, reason: 'no_user' };
      const r = await spendCreditUtil(userId, amount);
      if (activeUser.current !== userId) return { ok: false, reason: 'no_user' };
      if (r.ok) {
        requestId.current += 1;
        setBalance(r.balance);
        setLoading(false);
      }
      return r;
    },
    [userId]
  );

  const add = useCallback(
    async (amount: number, source: string): Promise<CreditOpResult> => {
      if (!userId || activeUser.current !== userId) return { ok: false, reason: 'no_user' };
      const r = await addCreditsUtil(userId, amount, source);
      if (activeUser.current !== userId) return { ok: false, reason: 'no_user' };
      if (r.ok) {
        requestId.current += 1;
        setBalance(r.balance);
        setLoading(false);
      }
      return r;
    },
    [userId]
  );

  return { balance, loading, userId, refresh, spend, add };
}
