<script setup>
import { computed } from 'vue'

const props = defineProps({
  search: {
    type: String,
    default: '',
  },
  genre: {
    type: String,
    default: null,
  },
  status: {
    type: String,
    default: 'all',
  },
  genres: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits([
  'update:search',
  'update:genre',
  'update:status',
  'reset',
])

const statusOptions = [
  { label: 'Все', value: 'all' },
  { label: 'Просмотрены', value: 'watched' },
  { label: 'К просмотру', value: 'unwatched' },
]

const hasActiveFilters = computed(
  () => Boolean(props.search.trim()) || Boolean(props.genre) || props.status !== 'all'
)
</script>

<template>
  <q-card flat bordered class="q-mb-md">
    <q-card-section>
      <div class="row q-col-gutter-sm items-center">
        <div class="col-12 col-md-4">
          <q-input
            :model-value="search"
            label="Поиск по названию или режиссёру"
            outlined
            dense
            clearable
            @update:model-value="emit('update:search', $event ?? '')"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            :model-value="genre"
            :options="genres"
            label="Жанр"
            outlined
            dense
            clearable
            @update:model-value="emit('update:genre', $event)"
          />
        </div>

        <div class="col-12 col-sm-6 col-md-auto">
          <q-btn-toggle
            :model-value="status"
            :options="statusOptions"
            unelevated
            no-caps
            dense
            toggle-color="primary"
            class="full-width"
            @update:model-value="emit('update:status', $event)"
          />
        </div>

        <div v-if="hasActiveFilters" class="col-12 col-md-auto">
          <q-btn
            flat
            dense
            color="grey-7"
            icon="filter_alt_off"
            label="Сбросить"
            no-caps
            @click="emit('reset')"
          />
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>
