import { computed, ref, type ComputedRef, type Ref } from 'vue';
import type { ClockEvent, ClockEventsByHour } from '@/types/clock-events';

export interface AdminEvent {
  id: number;
  hour: number;
  minute: number;
  icon: string;
  label?: string;
}

export type AdminEventInput = Omit<AdminEvent, 'id'>;

export interface UseEventsAdminOptions {
  /** Defaults to `${import.meta.env.BASE_URL}events.json` (subpath-safe). */
  url?: string;
}

export interface UseEventsAdminReturn {
  /** All entries, sorted by hour then minute. */
  entries: ComputedRef<AdminEvent[]>;
  isLoading: Ref<boolean>;
  loadError: Ref<string | null>;
  /** Current entries serialized in the events.json file format. */
  exportJson: ComputedRef<string>;
  load: () => Promise<void>;
  addEntry: (entry: AdminEventInput) => void;
  updateEntry: (id: number, entry: AdminEventInput) => void;
  removeEntry: (id: number) => void;
}

export function useEventsAdmin(options: UseEventsAdminOptions = {}): UseEventsAdminReturn {
  const url = options.url ?? `${import.meta.env.BASE_URL}events.json`;
  const rawEntries = ref<AdminEvent[]>([]);
  const isLoading = ref(false);
  const loadError = ref<string | null>(null);
  let nextId = 1;

  function fromEventsByHour(data: ClockEventsByHour): AdminEvent[] {
    const result: AdminEvent[] = [];
    for (const [hourKey, events] of Object.entries(data)) {
      const hour = Number(hourKey);
      for (const event of events ?? []) {
        const entry: AdminEvent = { id: nextId++, hour, minute: event.minute, icon: event.icon };
        if (event.label !== undefined) entry.label = event.label;
        result.push(entry);
      }
    }
    return result;
  }

  async function load(): Promise<void> {
    isLoading.value = true;
    loadError.value = null;
    try {
      const response = await fetch(url, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = (await response.json()) as ClockEventsByHour;
      rawEntries.value = fromEventsByHour(data);
    } catch (err) {
      loadError.value =
        err instanceof Error ? err.message : 'Unbekannter Fehler beim Laden von events.json';
    } finally {
      isLoading.value = false;
    }
  }

  const entries = computed(() =>
    [...rawEntries.value].sort((a, b) => a.hour - b.hour || a.minute - b.minute),
  );

  function addEntry(entry: AdminEventInput): void {
    rawEntries.value.push({ id: nextId++, ...entry });
  }

  function updateEntry(id: number, entry: AdminEventInput): void {
    const index = rawEntries.value.findIndex((e) => e.id === id);
    if (index !== -1) rawEntries.value[index] = { id, ...entry };
  }

  function removeEntry(id: number): void {
    rawEntries.value = rawEntries.value.filter((e) => e.id !== id);
  }

  const exportJson = computed(() => {
    const byHour: ClockEventsByHour = {};
    for (const entry of entries.value) {
      const event: ClockEvent = { minute: entry.minute, icon: entry.icon };
      if (entry.label !== undefined) event.label = entry.label;
      (byHour[entry.hour] ??= []).push(event);
    }
    return JSON.stringify(byHour, null, 2);
  });

  return { entries, isLoading, loadError, exportJson, load, addEntry, updateEntry, removeEntry };
}
