<script setup>
import { ref, computed, watch, nextTick, useTemplateRef } from 'vue'
import { MOVIE_GENRES } from '@/constants/genres'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  movie: {
    type: Object,
    default: null,
  },
  saving: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

const formRef = useTemplateRef('formRef')
const currentYear = new Date().getFullYear()

function createEmptyForm() {
  return {
    title: '',
    director: '',
    genre: MOVIE_GENRES[0],
    year: currentYear,
    duration: 120,
    watched: false,
    rating: null,
    watchedDate: null,
    description: '',
  }
}

const form = ref(createEmptyForm())

const isEditMode = computed(() => Boolean(props.movie?.id))

watch(
  () => props.modelValue,
  (isOpen) => {
    if (!isOpen) return
    if (props.movie) {
      form.value = {
        title: props.movie.title ?? '',
        director: props.movie.director ?? '',
        genre: props.movie.genre ?? MOVIE_GENRES[0],
        year: props.movie.year ?? currentYear,
        duration: props.movie.duration ?? 120,
        watched: Boolean(props.movie.watched),
        rating: props.movie.rating ?? null,
        watchedDate: props.movie.watchedDate ?? null,
        description: props.movie.description ?? '',
      }
    } else {
      form.value = createEmptyForm()
    }
    nextTick(() => formRef.value?.resetValidation())
  }
)

watch(
  () => form.value.watched,
  (watched) => {
    if (!watched) {
      form.value.rating = null
      form.value.watchedDate = null
    } else if (!form.value.watchedDate) {
      form.value.watchedDate = new Date().toISOString().slice(0, 10)
    }
  }
)

const titleRules = [
  (val) =>
    (val && val.trim().length >= 2) || 'Название должно содержать минимум 2 символа',
]

const directorRules = [
  (val) =>
    (val && val.trim().length >= 2) || 'Укажите режиссёра (минимум 2 символа)',
]

const genreRules = [(val) => Boolean(val) || 'Выберите жанр']

const yearRules = [
  (val) =>
    (val !== null && val !== '' && Number(val) >= 1895 && Number(val) <= currentYear + 5) ||
    `Год выхода: от 1895 до ${currentYear + 5}`,
]

const durationRules = [
  (val) =>
    (val !== null && val !== '' && Number(val) >= 1 && Number(val) <= 600) ||
    'Длительность: от 1 до 600 минут',
]

// Зависимое правило 1: оценка обязательна, только если фильм отмечен как просмотренный
const ratingRules = [
  (val) => {
    if (!form.value.watched) return true
    const num = Number(val)
    return (
      (val !== null && val !== '' && num >= 1 && num <= 10) ||
      'Для просмотренного фильма укажите оценку от 1 до 10'
    )
  },
]

// Зависимое правило 2: дата просмотра обязательна при watched=true и не может быть раньше года выхода фильма
const watchedDateRules = [
  (val) => {
    if (!form.value.watched) return true
    if (!val || !/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      return 'Укажите дату просмотра в формате ГГГГ-ММ-ДД'
    }
    const watchedYear = Number(val.slice(0, 4))
    if (form.value.year && watchedYear < Number(form.value.year)) {
      return `Дата просмотра не может быть раньше года выхода фильма (${form.value.year})`
    }
    return true
  },
]

function closeDialog() {
  if (props.saving) return
  emit('update:modelValue', false)
}

async function handleSubmit() {
  if (props.saving) return
  const valid = await formRef.value?.validate()
  if (!valid) return

  const payload = {
    title: form.value.title.trim(),
    director: form.value.director.trim(),
    genre: form.value.genre,
    year: Number(form.value.year),
    duration: Number(form.value.duration),
    watched: form.value.watched,
    rating: form.value.watched ? Number(form.value.rating) : null,
    watchedDate: form.value.watched ? form.value.watchedDate : null,
    description: form.value.description.trim(),
  }

  emit('save', payload)
}
</script>

<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
  >
    <q-card class="dialog-card">
      <q-card-section class="row items-center justify-between">
        <div class="text-h6">
          {{ isEditMode ? 'Редактировать фильм' : 'Добавить фильм' }}
        </div>
        <q-btn
          flat
          round
          dense
          icon="close"
          :disable="saving"
          aria-label="Закрыть"
          @click="closeDialog"
        />
      </q-card-section>

      <q-separator />

      <q-form ref="formRef" @submit.prevent="handleSubmit">
        <q-card-section class="q-gutter-sm scroll dialog-body">
          <q-input
            v-model="form.title"
            label="Название фильма *"
            outlined
            dense
            lazy-rules
            :disable="saving"
            :rules="titleRules"
          />

          <q-input
            v-model="form.director"
            label="Режиссёр *"
            outlined
            dense
            lazy-rules
            :disable="saving"
            :rules="directorRules"
          />

          <q-select
            v-model="form.genre"
            :options="MOVIE_GENRES"
            label="Жанр *"
            outlined
            dense
            lazy-rules
            :disable="saving"
            :rules="genreRules"
          />

          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-input
                v-model.number="form.year"
                type="number"
                label="Год выхода *"
                outlined
                dense
                lazy-rules
                :disable="saving"
                :rules="yearRules"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model.number="form.duration"
                type="number"
                label="Длительность (мин) *"
                outlined
                dense
                lazy-rules
                :disable="saving"
                :rules="durationRules"
              />
            </div>
          </div>

          <q-toggle
            v-model="form.watched"
            label="Фильм уже просмотрен"
            color="positive"
            :disable="saving"
          />

          <div v-if="form.watched" class="row q-col-gutter-sm">
            <div class="col-12 col-sm-5">
              <q-input
                v-model.number="form.rating"
                type="number"
                min="1"
                max="10"
                label="Оценка (1–10) *"
                outlined
                dense
                lazy-rules
                :disable="saving"
                :rules="ratingRules"
              />
            </div>

            <div class="col-12 col-sm-7">
              <q-input
                v-model="form.watchedDate"
                label="Дата просмотра *"
                mask="####-##-##"
                placeholder="ГГГГ-ММ-ДД"
                outlined
                dense
                lazy-rules
                :disable="saving"
                :rules="watchedDateRules"
              >
                <template #append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                      <q-date v-model="form.watchedDate" mask="YYYY-MM-DD">
                        <div class="row items-center justify-end">
                          <q-btn v-close-popup label="Готово" color="primary" flat no-caps />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </div>
          </div>

          <q-input
            v-model="form.description"
            type="textarea"
            rows="3"
            label="Описание / заметка"
            outlined
            dense
            :disable="saving"
          />
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md">
          <q-btn
            flat
            label="Отмена"
            no-caps
            :disable="saving"
            @click="closeDialog"
          />
          <q-btn
            type="submit"
            color="primary"
            :label="isEditMode ? 'Сохранить' : 'Добавить'"
            :loading="saving"
            unelevated
            no-caps
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.dialog-card {
  width: 540px;
  max-width: 95vw;
}

.dialog-body {
  max-height: 70vh;
}
</style>
