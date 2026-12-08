<script setup>
defineProps({
  movie: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['open', 'edit', 'delete', 'toggleWatched'])
</script>

<template>
  <q-card flat bordered class="movie-card full-height column justify-between">
    <q-card-section>
      <div class="row items-start justify-between no-wrap q-gutter-xs">
        <div class="text-subtitle1 text-weight-medium">
          <router-link
            :to="{ name: 'movie-detail', params: { id: movie.id } }"
            class="movie-link text-primary"
          >
            {{ movie.title }}
          </router-link>
        </div>
        <q-badge
          :color="movie.watched ? 'positive' : 'warning'"
          :text-color="movie.watched ? 'white' : 'dark'"
          :label="movie.watched ? 'Просмотрен' : 'К просмотру'"
        />
      </div>

      <div class="text-caption text-grey-7 q-mt-xs">
        {{ movie.director }} · {{ movie.year }} · {{ movie.duration }} мин
      </div>

      <div class="row items-center q-gutter-xs q-mt-sm">
        <q-chip dense outline color="primary" icon="category">
          {{ movie.genre }}
        </q-chip>
        <q-chip
          v-if="movie.watched && movie.rating !== null"
          dense
          color="amber-8"
          text-color="white"
          icon="star"
        >
          {{ movie.rating }} / 10
        </q-chip>
      </div>

      <p
        v-if="movie.description"
        class="text-body2 text-grey-7 q-mt-sm q-mb-none movie-description"
      >
        {{ movie.description }}
      </p>
    </q-card-section>

    <q-separator />

    <q-card-actions align="between">
      <q-btn
        flat
        dense
        no-caps
        :color="movie.watched ? 'grey-7' : 'positive'"
        :icon="movie.watched ? 'visibility_off' : 'check'"
        :label="movie.watched ? 'В план' : 'Просмотрен'"
        @click="emit('toggleWatched', movie)"
      />

      <div>
        <q-btn
          flat
          dense
          round
          color="primary"
          icon="open_in_new"
          aria-label="Подробнее"
          @click="emit('open', movie.id)"
        >
          <q-tooltip>Подробнее</q-tooltip>
        </q-btn>
        <q-btn
          flat
          dense
          round
          color="secondary"
          icon="edit"
          aria-label="Редактировать"
          @click="emit('edit', movie)"
        >
          <q-tooltip>Редактировать</q-tooltip>
        </q-btn>
        <q-btn
          flat
          dense
          round
          color="negative"
          icon="delete"
          aria-label="Удалить"
          @click="emit('delete', movie)"
        >
          <q-tooltip>Удалить</q-tooltip>
        </q-btn>
      </div>
    </q-card-actions>
  </q-card>
</template>

<style scoped>
.movie-link {
  text-decoration: none;
}

.movie-link:hover {
  text-decoration: underline;
}

.movie-description {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
