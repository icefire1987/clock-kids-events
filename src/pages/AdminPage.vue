<template>
  <div class="admin-page-scroll">
    <div class="admin-page q-pa-md">
      <div class="row items-center justify-between q-mb-md">
        <div class="text-h5">Ereignisse verwalten</div>
        <q-btn
          color="primary"
          icon="add"
          no-caps
          label="Eintrag hinzufügen"
          @click="openAddDialog"
        />
      </div>

      <q-banner v-if="loadError" class="bg-negative text-white q-mb-md">
        Fehler beim Laden von events.json: {{ loadError }}
      </q-banner>

      <q-list bordered separator class="q-mb-lg">
        <q-item v-for="entry in entries" :key="entry.id">
          <q-item-section avatar>
            <div class="admin-page__icon">{{ entry.icon }}</div>
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ formatTime(entry.hour, entry.minute) }}</q-item-label>
            <q-item-label v-if="entry.label" caption>{{ entry.label }}</q-item-label>
          </q-item-section>
          <q-item-section side>
            <div class="row q-gutter-xs">
              <q-btn flat round dense icon="edit" @click="openEditDialog(entry)" />
              <q-btn
                flat
                round
                dense
                icon="delete"
                color="negative"
                @click="removeEntry(entry.id)"
              />
            </div>
          </q-item-section>
        </q-item>

        <q-item v-if="entries.length === 0">
          <q-item-section>Noch keine Einträge vorhanden.</q-item-section>
        </q-item>
      </q-list>

      <div class="text-subtitle1 q-mb-sm">JSON für public/events.json</div>
      <q-input
        :model-value="exportJson"
        type="textarea"
        readonly
        outlined
        autogrow
        class="admin-page__json"
      />
      <div class="row items-center q-gutter-sm q-mt-sm">
        <q-btn
          color="primary"
          icon="content_copy"
          no-caps
          label="JSON kopieren"
          @click="copyJson"
        />
        <span v-if="copyState === 'success'" class="text-positive">Kopiert.</span>
        <span v-else-if="copyState === 'error'" class="text-negative"
          >Kopieren fehlgeschlagen – Text manuell markieren.</span
        >
      </div>
      <div class="text-caption q-mt-xs">
        Text in public/events.json einfügen und die App neu deployen.
      </div>

      <EventFormDialog v-model="formOpen" :initial="editingEntry" @save="onSave" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import EventFormDialog from '@/components/EventFormDialog.vue';
import {
  useEventsAdmin,
  type AdminEvent,
  type AdminEventInput,
} from '@/composables/useEventsAdmin';

const { entries, loadError, exportJson, load, addEntry, updateEntry, removeEntry } =
  useEventsAdmin();
void load();

const formOpen = ref(false);
const editingEntry = ref<AdminEvent | null>(null);
const copyState = ref<'idle' | 'success' | 'error'>('idle');
let copyStateTimeout: ReturnType<typeof setTimeout> | undefined;

function openAddDialog(): void {
  editingEntry.value = null;
  formOpen.value = true;
}

function openEditDialog(entry: AdminEvent): void {
  editingEntry.value = entry;
  formOpen.value = true;
}

function onSave(payload: AdminEventInput): void {
  if (editingEntry.value) {
    updateEntry(editingEntry.value.id, payload);
  } else {
    addEntry(payload);
  }
}

function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} Uhr`;
}

async function copyJson(): Promise<void> {
  try {
    await navigator.clipboard.writeText(exportJson.value);
    copyState.value = 'success';
  } catch {
    copyState.value = 'error';
  } finally {
    clearTimeout(copyStateTimeout);
    copyStateTimeout = setTimeout(() => {
      copyState.value = 'idle';
    }, 2500);
  }
}
</script>

<style scoped lang="scss">
.admin-page-scroll {
  position: fixed;
  inset: 0;
  overflow-y: auto;
  background: #ffffff;
}

.admin-page {
  max-width: 640px;
  margin: 0 auto;
}

.admin-page__icon {
  font-size: 24px;
  line-height: 1;
}

.admin-page__json {
  font-family: monospace;
}
</style>
