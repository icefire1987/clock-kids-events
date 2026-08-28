import { computed, onBeforeUnmount, ref, watch, type ComputedRef, type Ref } from 'vue';
import type { ClockEvent, ClockEventsByHour } from '@/types/clock-events';

export interface UseClockEventsOptions {
  /** Reactive current hour (0-23); triggers a re-fetch each time it changes. */
  hour: Ref<number> | ComputedRef<number>;
  /** Defaults to `${import.meta.env.BASE_URL}events.json` (subpath-safe). */
  url?: string;
}

export interface UseClockEventsReturn {
  eventsByHour: Ref<ClockEventsByHour | null>;
  /** Events for the current hour, sorted by minute. Empty array if none/not loaded yet. */
  currentHourEvents: ComputedRef<ClockEvent[]>;
  isLoading: Ref<boolean>;
  loadError: Ref<string | null>;
  refresh: () => Promise<void>;
}

export function useClockEvents(options: UseClockEventsOptions): UseClockEventsReturn {
  const url = options.url ?? `${import.meta.env.BASE_URL}events.json`;
  const eventsByHour = ref<ClockEventsByHour | null>(null);
  const isLoading = ref(false);
  const loadError = ref<string | null>(null);

  async function refresh(): Promise<void> {
    isLoading.value = eventsByHour.value === null;
    try {
      const response = await fetch(url, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      eventsByHour.value = (await response.json()) as ClockEventsByHour;
      loadError.value = null;
    } catch (err) {
      // Keep last-known-good eventsByHour untouched; only surface the error.
      loadError.value = err instanceof Error ? err.message : 'Unknown error loading events.json';
      console.warn('[useClockEvents] fetch failed, keeping last known data:', err);
    } finally {
      isLoading.value = false;
    }
  }

  // Fires immediately on setup (initial load) AND every time `hour` changes (rollover).
  const stopWatch = watch(
    options.hour,
    () => {
      void refresh();
    },
    { immediate: true },
  );
  onBeforeUnmount(stopWatch);

  const currentHourEvents = computed<ClockEvent[]>(() =>
    [...(eventsByHour.value?.[options.hour.value] ?? [])].sort((a, b) => a.minute - b.minute),
  );

  return { eventsByHour, currentHourEvents, isLoading, loadError, refresh };
}
