import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

export interface UseWakeLockReturn {
  isSupported: boolean;
  isActive: Ref<boolean>;
}

/** Keeps the screen awake (best-effort) while the clock is visible, using the Screen Wake Lock API. */
export function useWakeLock(): UseWakeLockReturn {
  const isSupported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const isActive = ref(false);
  let sentinel: WakeLockSentinel | null = null;

  async function acquire() {
    if (!isSupported || document.visibilityState !== 'visible') return;
    try {
      sentinel = await navigator.wakeLock.request('screen');
      isActive.value = true;
      sentinel.addEventListener('release', () => {
        isActive.value = false;
      });
    } catch {
      isActive.value = false; // e.g. low battery - best-effort only
    }
  }

  function handleVisibilityChange() {
    if (document.visibilityState === 'visible') void acquire();
  }

  onMounted(() => {
    void acquire();
    document.addEventListener('visibilitychange', handleVisibilityChange);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    void sentinel?.release();
  });

  return { isSupported, isActive };
}
