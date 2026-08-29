import { ref, type Ref } from 'vue';

export interface UseFullscreenReturn {
  isSupported: boolean;
  isFullscreen: Ref<boolean>;
  requestFullscreen: () => Promise<void>;
}

/** Best-effort Fullscreen API wrapper - fallback for opening the app as a plain Safari tab. */
export function useFullscreen(): UseFullscreenReturn {
  const isSupported =
    typeof document !== 'undefined' && 'requestFullscreen' in document.documentElement;
  const isFullscreen = ref(Boolean(document.fullscreenElement));

  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = Boolean(document.fullscreenElement);
  });

  async function requestFullscreen(): Promise<void> {
    if (!isSupported || document.fullscreenElement) return;
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // iPadOS Safari's Fullscreen API support is inconsistent across versions - silently no-op.
    }
  }

  return { isSupported, isFullscreen, requestFullscreen };
}
