<template>
  <q-dialog v-model="show" @hide="onHide">
    <q-card class="emoji-picker">
      <q-card-section>
        <q-input v-model="search" dense outlined clearable autofocus placeholder="Suchen…" />
      </q-card-section>

      <q-separator />

      <q-card-section class="emoji-picker__body scroll">
        <div v-if="search.trim()" class="emoji-picker__grid">
          <button
            v-for="item in searchResults"
            :key="item.emoji"
            type="button"
            class="emoji-picker__item"
            :title="item.name"
            @click="select(item.emoji)"
          >
            {{ item.emoji }}
          </button>
          <div v-if="searchResults.length === 0" class="emoji-picker__empty">Keine Treffer.</div>
        </div>

        <div v-else>
          <div v-for="group in groups" :key="group.name" class="emoji-picker__group">
            <div class="emoji-picker__group-title">{{ group.name }}</div>
            <div class="emoji-picker__grid">
              <button
                v-for="item in group.items"
                :key="item.emoji"
                type="button"
                class="emoji-picker__item"
                :title="item.name"
                @click="select(item.emoji)"
              >
                {{ item.emoji }}
              </button>
            </div>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import emojiByGroupData from 'unicode-emoji-json/data-by-group.json';

interface EmojiItem {
  emoji: string;
  name: string;
}

interface EmojiGroupData {
  name: string;
  emojis: EmojiItem[];
}

const emojiGroupData = emojiByGroupData as EmojiGroupData[];

export interface EmojiPickerDialogProps {
  modelValue: boolean;
}

const props = defineProps<EmojiPickerDialogProps>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  select: [emoji: string];
}>();

const search = ref('');

const show = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

const groups = computed(() =>
  emojiGroupData.map((group) => ({ name: group.name, items: group.emojis })),
);

const allItems = computed(() => groups.value.flatMap((group) => group.items));

const searchResults = computed(() => {
  const query = search.value.trim().toLowerCase();
  if (!query) return [];
  return allItems.value.filter((item) => item.name.toLowerCase().includes(query));
});

function select(emoji: string): void {
  emit('select', emoji);
  show.value = false;
}

function onHide(): void {
  search.value = '';
}
</script>

<style scoped lang="scss">
.emoji-picker {
  width: 480px;
  max-width: 90vw;
}

.emoji-picker__body {
  max-height: 50vh;
}

.emoji-picker__group + .emoji-picker__group {
  margin-top: 12px;
}

.emoji-picker__group-title {
  font-size: 12px;
  font-weight: 700;
  color: #6b7690;
  text-transform: uppercase;
  margin-bottom: 4px;
}

.emoji-picker__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
  gap: 4px;
}

.emoji-picker__item {
  border: none;
  background: transparent;
  border-radius: 6px;
  font-size: 22px;
  line-height: 1.6;
  cursor: pointer;
  padding: 2px;

  &:hover {
    background: #eef1f8;
  }
}

.emoji-picker__empty {
  color: #6b7690;
  padding: 8px 0;
}
</style>
