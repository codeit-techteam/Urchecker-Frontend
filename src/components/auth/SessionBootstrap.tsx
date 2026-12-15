import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/auth.store';
import {
  reconcileSessionWithAuth,
  startSessionAutosave,
} from '@/services/session/sessionVault';

/**
 * After persisted stores hydrate, bind visible app data to the signed-in
 * account (or guest). Later login/logout switches are handled by auth actions.
 */
export function SessionBootstrap() {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const started = useRef(false);

  useEffect(() => {
    if (!isHydrated || started.current) return;
    started.current = true;
    const { isAuthenticated, user } = useAuthStore.getState();
    void reconcileSessionWithAuth({ isAuthenticated, user }).then(() => {
      startSessionAutosave();
    });
  }, [isHydrated]);

  return null;
}
