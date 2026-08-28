<template>
  <div class="fullscreen clock-page flex flex-center" @click="requestFullscreen">
    <AnalogClock class="clock-page__clock" :now="now" :events="currentHourEvents" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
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
