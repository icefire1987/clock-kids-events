<template>
  <q-dialog v-model="show" @hide="onHide">
    <q-card class="event-form">
      <q-card-section>
        <div class="text-h6">{{ isEditing ? 'Eintrag bearbeiten' : 'Eintrag hinzufügen' }}</div>
      </q-card-section>

      <q-card-section class="q-gutter-md">
        <div class="row q-gutter-md">
          <q-input
            v-model.number="hour"
            type="number"
            label="Stunde"
            hint="0–23"
            :min="0"
            :max="23"
            outlined
            dense
            class="col"
          />
          <q-input
            v-model.number="minute"
            type="number"
            label="Minute"
            hint="0–59"
            :min="0"
            :max="59"
            outlined
            dense
            class="col"
          />
        </div>

        <div class="row items-center q-gutter-sm">
          <q-btn
            outline
            no-caps
            :label="icon ? 'Icon ändern' : 'Icon auswählen'"
            @click="pickerOpen = true"
          />
          <div v-if="icon" class="event-form__icon-preview">{{ icon }}</div>
        </div>

        <q-input v-model="label" label="Label (optional)" outlined dense />
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Abbrechen" @click="show = false" />
        <q-btn color="primary" label="Speichern" :disable="!isValid" @click="onSave" />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <EmojiPickerDialog v-model="pickerOpen" @select="onSelectIcon" />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import EmojiPickerDialog from '@/components/EmojiPickerDialog.vue';
import type { AdminEvent, AdminEventInput } from '@/composables/useEventsAdmin';

export interface EventFormDialogProps {
  modelValue: boolean;
  initial?: AdminEvent | null;
}

const props = withDefaults(defineProps<EventFormDialogProps>(), {
  initial: null,
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [entry: AdminEventInput];
}>();

const show = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

const isEditing = computed(() => props.initial != null);

const hour = ref(7);
const minute = ref(0);
const icon = ref('');
const label = ref('');
const pickerOpen = ref(false);

function resetForm(): void {
  hour.value = props.initial?.hour ?? 7;
  minute.value = props.initial?.minute ?? 0;
  icon.value = props.initial?.icon ?? '';
  label.value = props.initial?.label ?? '';
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) resetForm();
  },
);

const isValid = computed(
  () =>
    Number.isInteger(hour.value) &&
    hour.value >= 0 &&
    hour.value <= 23 &&
    Number.isInteger(minute.value) &&
    minute.value >= 0 &&
    minute.value <= 59 &&
    icon.value.trim().length > 0,
);

function onSelectIcon(emoji: string): void {
  icon.value = emoji;
}

function onSave(): void {
  if (!isValid.value) return;
  const trimmedLabel = label.value.trim();
  const entry: AdminEventInput = { hour: hour.value, minute: minute.value, icon: icon.value };
  if (trimmedLabel) entry.label = trimmedLabel;
  emit('save', entry);
  show.value = false;
}

function onHide(): void {
  pickerOpen.value = false;
}
</script>

<style scoped lang="scss">
.event-form {
  width: 420px;
  max-width: 90vw;
}

.event-form__icon-preview {
  font-size: 28px;
  line-height: 1;
}
</style>
