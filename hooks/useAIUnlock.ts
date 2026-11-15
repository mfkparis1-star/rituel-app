import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePremium } from './usePremium';
import { useCredits } from './useCredits';

const UNLOCKS_PREFIX = 'rituel_ai_unlocks_v2:';

export type AIScope = 'skin_analysis' | 'routine_optimize' | 'makeup_full';

type UnlockMap = Record<string, true>;

async function readUnlocks(userId: string): Promise<UnlockMap> {
  try {
    const raw = await AsyncStorage.getItem(UNLOCKS_PREFIX + userId);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function writeUnlocks(userId: string, map: UnlockMap): Promise<void> {
  try {
    await AsyncStorage.setItem(UNLOCKS_PREFIX + userId, JSON.stringify(map));
  } catch {}
}

function makeKey(scope: AIScope, resultId: string): string {
  return `${scope}:${resultId}`;
}

/**
 * useAIUnlock — per-result AI unlock tracking.
 *
 * Phase 15 decision 4A:
 * - Premium users always unlocked.
 * - Free users unlock per-result via 1 credit spend.
 * - Unlocks persist in AsyncStorage with scope:resultId key.
 * - Refund-aware: refundUnlock removes unlock and refunds credit.
 */
export function useAIUnlock(scope: AIScope) {
  const { isPremium } = usePremium();
  const { spend, add, balance, userId } = useCredits();
  const [unlocks, setUnlocks] = useState<UnlockMap>({});
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const loading = loadedFor !== userId;

  useEffect(() => {
    let mounted = true;
    if (!userId) return;
    readUnlocks(userId).then((map) => {
      if (mounted) {
        setUnlocks(map);
        setLoadedFor(userId);
      }
    });
    return () => {
      mounted = false;
    };
  }, [userId]);

  const isUnlocked = useCallback(
    (resultId: string): boolean => {
      if (isPremium) return true;
      return !!userId && !loading && unlocks[makeKey(scope, resultId)] === true;
    },
    [isPremium, unlocks, scope, userId, loading]
  );

  const unlock = useCallback(
    async (resultId: string): Promise<{ ok: true } | { ok: false; reason: 'insufficient' | 'error' }> => {
      if (isPremium) return { ok: true };
      if (!userId || loading) return { ok: false, reason: 'error' };
      const key = makeKey(scope, resultId);
      if (unlocks[key]) return { ok: true };

      const r = await spend(1);
      if (!r.ok) {
        if (r.reason === 'insufficient') return { ok: false, reason: 'insufficient' };
        return { ok: false, reason: 'error' };
      }

      const next = { ...unlocks, [key]: true as const };
      setUnlocks(next);
      await writeUnlocks(userId, next);
      return { ok: true };
    },
    [isPremium, unlocks, scope, spend, userId, loading]
  );

  const refundUnlock = useCallback(
    async (resultId: string): Promise<void> => {
      if (isPremium || !userId || loading) return;
      const key = makeKey(scope, resultId);
      if (!unlocks[key]) return;

      const next = { ...unlocks };
      delete next[key];
      setUnlocks(next);
      await writeUnlocks(userId, next);
      await add(1, 'ai_unlock_refund');
    },
    [isPremium, unlocks, scope, add, userId, loading]
  );

  return { isUnlocked, unlock, refundUnlock, isPremium, balance, loading };
}
