import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

export interface UseNowReturn {
  now: Ref<Date>;
}

/** Reactive Date, updated once per second, aligned to the wall-clock second boundary. */
export function useNow(intervalMs = 1000): UseNowReturn {
  const now = ref(new Date());
  let timer: ReturnType<typeof setInterval> | undefined;
  let alignTimeout: ReturnType<typeof setTimeout> | undefined;

  function tick() {
    now.value = new Date();
  }

  onMounted(() => {
    const msIntoSecond = new Date().getMilliseconds();
    alignTimeout = setTimeout(() => {
      tick();
      timer = setInterval(tick, intervalMs);
    }, intervalMs - msIntoSecond);
  });

  onBeforeUnmount(() => {
    if (alignTimeout) clearTimeout(alignTimeout);
    if (timer) clearInterval(timer);
  });

  return { now };
}
