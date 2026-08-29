<template>
  <svg class="analog-clock" viewBox="0 0 200 200" role="img" aria-label="Analoge Uhr">
    <circle class="clock-face-rim" cx="100" cy="100" r="96" />
    <circle class="clock-face" cx="100" cy="100" r="93" />

    <line
      v-for="tick in minuteTicks"
      :key="`tick-${tick.minute}`"
      :x1="tick.x1"
      :y1="tick.y1"
      :x2="tick.x2"
      :y2="tick.y2"
      :class="['clock-tick', tick.major ? 'clock-tick--major' : 'clock-tick--minor']"
    />

    <text
      v-for="label in minuteLabels"
      :key="`minute-label-${label.minute}`"
      class="clock-minute-label"
      :x="label.x"
      :y="label.y"
      text-anchor="middle"
      dominant-baseline="central"
    >
      {{ label.text }}
    </text>

    <text
      v-for="hourNum in hourNumbers"
      :key="`hour-${hourNum.n}`"
      class="clock-hour-label"
      :x="hourNum.x"
      :y="hourNum.y"
      text-anchor="middle"
      dominant-baseline="central"
    >
      {{ hourNum.n }}
    </text>

    <g
      v-for="event in eventMarkers"
      :key="`event-${event.minute}-${event.icon}`"
      :class="['clock-event', event.isPast ? 'clock-event--past' : 'clock-event--upcoming']"
      role="img"
      :aria-label="event.label ?? event.icon"
    >
      <title v-if="event.label">{{ event.label }}</title>
      <circle class="clock-event-badge" :cx="event.x" :cy="event.y" r="9" />
      <text
        v-if="!event.isImage"
        class="clock-event-icon"
        :x="event.x"
        :y="event.y"
        text-anchor="middle"
        dominant-baseline="central"
      >
        {{ event.icon }}
      </text>
      <image
        v-else
        :href="event.iconUrl"
        :x="event.x - 8"
        :y="event.y - 8"
        width="16"
        height="16"
      />
    </g>

    <g
      v-if="targetMarker"
      class="clock-marker"
      :class="targetMarker.isPast ? 'clock-marker--past' : 'clock-marker--upcoming'"
      role="img"
      aria-label="Markierte Zielzeit"
    >
      <circle class="clock-marker-badge" :cx="targetMarker.x" :cy="targetMarker.y" r="9" />
      <text
        v-if="!targetMarker.isImage"
        class="clock-marker-icon"
        :x="targetMarker.x"
        :y="targetMarker.y"
        text-anchor="middle"
        dominant-baseline="central"
      >
        {{ targetMarker.icon }}
      </text>
      <image
        v-else
        :href="targetMarker.iconUrl"
        :x="targetMarker.x - 8"
        :y="targetMarker.y - 8"
        width="16"
        height="16"
      />
    </g>

    <line
      class="clock-hand clock-hand--hour"
      x1="100"
      y1="100"
      :x2="hourHandEnd.x"
      :y2="hourHandEnd.y"
    />
    <line
      class="clock-hand clock-hand--minute"
      x1="100"
      y1="100"
      :x2="minuteHandEnd.x"
      :y2="minuteHandEnd.y"
    />
    <line
      class="clock-hand clock-hand--second"
      x1="100"
      y1="100"
      :x2="secondHandEnd.x"
      :y2="secondHandEnd.y"
    />

    <circle class="clock-hub" cx="100" cy="100" r="4" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ClockEvent } from '@/types/clock-events';
import { isIconImagePath } from '@/types/clock-events';
import { handAngles, minuteAngle, pointOnClockFace } from '@/utils/clock-geometry';

export interface ClockMarker {
  /** Hour of day (0-23) the marker points to. */
  hour: number;
  /** Minute of the hour (0-59) the marker points to. */
  minute: number;
  icon: string;
}

export interface AnalogClockProps {
  now: Date;
  events?: ClockEvent[];
  /** Optional single target-time marker (e.g. from a URL parameter), positioned like the hour hand. */
  marker?: ClockMarker | null;
}

const props = withDefaults(defineProps<AnalogClockProps>(), {
  events: () => [],
  marker: null,
});

const angles = computed(() => handAngles(props.now));

const hourHandEnd = computed(() => pointOnClockFace(angles.value.hourAngle, 36));
const minuteHandEnd = computed(() => pointOnClockFace(angles.value.minuteAngle, 52));
const secondHandEnd = computed(() => pointOnClockFace(angles.value.secondAngle, 58));

const hourNumbers = computed(() =>
  Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
    const { x, y } = pointOnClockFace((n % 12) * 30, 62);
    return { n, x, y };
  }),
);

const minuteTicks = computed(() =>
  Array.from({ length: 60 }, (_, m) => m).map((m) => {
    const major = m % 5 === 0;
    const angle = minuteAngle(m);
    const outer = pointOnClockFace(angle, 93);
    const inner = pointOnClockFace(angle, major ? 84 : 89);
    return { minute: m, major, x1: outer.x, y1: outer.y, x2: inner.x, y2: inner.y };
  }),
);

const minuteLabels = computed(() =>
  Array.from({ length: 12 }, (_, i) => (i + 1) * 5).map((minute) => {
    const { x, y } = pointOnClockFace(minuteAngle(minute), 77);
    return { minute, x, y, text: String(minute).padStart(2, '0') };
  }),
);

const eventMarkers = computed(() =>
  props.events.map((event) => {
    const { x, y } = pointOnClockFace(minuteAngle(event.minute), 88);
    const isImage = isIconImagePath(event.icon);
    return {
      minute: event.minute,
      icon: event.icon,
      label: event.label,
      x,
      y,
      isImage,
      iconUrl: isImage ? `${import.meta.env.BASE_URL}${event.icon}` : event.icon,
      isPast: event.minute < props.now.getMinutes(),
    };
  }),
);

const targetMarker = computed(() => {
  const marker = props.marker;
  // Only relevant during its own hour - same "current hour only" model as regular events.
  if (!marker || marker.hour !== props.now.getHours()) return null;

  const { x, y } = pointOnClockFace(minuteAngle(marker.minute), 88);
  const isImage = isIconImagePath(marker.icon);

  return {
    x,
    y,
    icon: marker.icon,
    isImage,
    iconUrl: isImage ? `${import.meta.env.BASE_URL}${marker.icon}` : marker.icon,
    isPast: marker.minute < props.now.getMinutes(),
  };
});
</script>

<style scoped lang="scss">
.analog-clock {
  width: 100%;
  height: 100%;
}

.clock-face-rim {
  fill: #ffffff;
  stroke: #1a2b4c;
  stroke-width: 3;
}

.clock-face {
  fill: #fdfdfb;
  stroke: none;
}

.clock-tick {
  stroke: #1a2b4c;
}

.clock-tick--minor {
  stroke-width: 0.6;
  opacity: 0.5;
}

.clock-tick--major {
  stroke-width: 1.6;
}

.clock-minute-label {
  font-size: 5px;
  fill: #6b7690;
  font-family: 'Roboto', sans-serif;
  user-select: none;
}

.clock-hour-label {
  font-size: 13px;
  font-weight: 700;
  fill: #1a2b4c;
  font-family: 'Roboto', sans-serif;
  user-select: none;
}

.clock-event-badge {
  fill: #ffffff;
  stroke: #1a2b4c;
  stroke-width: 0.75;
}

.clock-event-icon {
  font-size: 12px;
  user-select: none;
}

.clock-event--past {
  opacity: 0.35;
  filter: grayscale(1);
}

.clock-event--upcoming {
  opacity: 1;
}

.clock-marker-badge {
  fill: #ffffff;
  stroke: #c62828;
  stroke-width: 2;
}

.clock-marker-icon {
  font-size: 12px;
  user-select: none;
}

.clock-marker--past {
  opacity: 0.35;
  filter: grayscale(1);
}

.clock-marker--upcoming {
  opacity: 1;
}

.clock-hand {
  stroke-linecap: round;
}

.clock-hand--hour {
  stroke: #1a2b4c;
  stroke-width: 5;
}

.clock-hand--minute {
  stroke: #2f4270;
  stroke-width: 3.5;
}

.clock-hand--second {
  stroke: #e0422f;
  stroke-width: 1.5;
}

.clock-hub {
  fill: #e0422f;
}
</style>
