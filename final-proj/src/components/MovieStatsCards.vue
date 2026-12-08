<script setup>
import { computed } from 'vue'

const props = defineProps({
  total: {
    type: Number,
    required: true,
  },
  watched: {
    type: Number,
    required: true,
  },
  unwatched: {
    type: Number,
    required: true,
  },
  averageRating: {
    type: Number,
    required: true,
  },
})

const cards = computed(() => [
  {
    label: 'Всего фильмов',
    value: props.total,
    icon: 'movie',
    color: 'primary',
  },
  {
    label: 'Просмотрено',
    value: props.watched,
    icon: 'check_circle',
    color: 'positive',
  },
  {
    label: 'К просмотру',
    value: props.unwatched,
    icon: 'schedule',
    color: 'warning',
  },
  {
    label: 'Средняя оценка',
    value: props.averageRating > 0 ? `${props.averageRating} / 10` : '—',
    icon: 'star',
    color: 'amber-8',
  },
])
</script>

<template>
  <div class="row q-col-gutter-md q-mb-md">
    <div
      v-for="card in cards"
      :key="card.label"
      class="col-12 col-sm-6 col-md-3"
    >
      <q-card flat bordered>
        <q-card-section class="row items-center no-wrap">
          <q-avatar
            :color="card.color"
            text-color="white"
            :icon="card.icon"
            size="44px"
          />
          <div class="q-ml-md">
            <div class="text-caption text-grey-7">{{ card.label }}</div>
            <div class="text-h6 text-weight-bold">{{ card.value }}</div>
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>
