<template>
  <div class="fullscreen clock-page flex flex-center" @click="requestFullscreen">
    <AnalogClock
      class="clock-page__clock"
      :now="now"
      :events="currentHourEvents"
      :marker="marker"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import AnalogClock from '@/components/AnalogClock.vue';
import { useNow } from '@/composables/useNow';
import { useClockEvents } from '@/composables/useClockEvents';
import { useFullscreen } from '@/composables/useFullscreen';
import { useWakeLock } from '@/composables/useWakeLock';

const { now } = useNow();
const hour = computed(() => now.value.getHours());
const { currentHourEvents } = useClockEvents({ hour });
const { requestFullscreen } = useFullscreen();
useWakeLock();

const route = useRoute();

/** Target-time marker from URL query, e.g. `?markerTime=19:00&markerIcon=🛌`. Null if absent/invalid. */
const marker = computed(() => {
  const time = firstQueryValue(route.query.markerTime);
  const icon = firstQueryValue(route.query.markerIcon);
  if (!time || !icon) return null;

  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  const hourStr = match?.[1];
  const minuteStr = match?.[2];
  if (!hourStr || !minuteStr) return null;

  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  return { hour, minute, icon };
});

function firstQueryValue(value: unknown): string | null {
  const single = Array.isArray(value) ? value[0] : value;
  return typeof single === 'string' && single.length > 0 ? single : null;
}
</script>

<style scoped lang="scss">
.clock-page {
  background: #eef1f8;
}

.clock-page__clock {
  width: min(92vw, 92vh);
  height: min(92vw, 92vh);
}
</style>
