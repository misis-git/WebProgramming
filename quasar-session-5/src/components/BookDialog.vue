<script setup>
import { reactive, watch } from 'vue'

const show = defineModel({ type: Boolean, default: false })

const emit = defineEmits(['save'])

const form = reactive({
  title: '',
  genre: '',
  pages: '',
  read: false,
})

watch(show, (isOpen) => {
  if (!isOpen) return
  form.title = ''
  form.genre = ''
  form.pages = ''
  form.read = false
})

const titleRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа',
]

const genreRules = [
  (val) => (val && val.trim().length >= 2) || 'Укажите жанр (минимум 2 символа)',
]

const pagesRules = [
  (val) => (val !== '' && val !== null) || 'Введите количество страниц',
  (val) => (Number.isInteger(Number(val)) && Number(val) > 0) || 'Целое число больше 0',
]

function onSubmit() {
  emit('save', {
    title: form.title.trim(),
    genre: form.genre.trim(),
    pages: Number(form.pages),
    read: form.read,
  })
  show.value = false
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card class="dialog-card">
      <q-card-section>
        <div class="text-h6">Новая книга</div>
      </q-card-section>

      <q-form @submit="onSubmit">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="form.title"
            label="Название"
            outlined
            autofocus
            :rules="titleRules"
          />
          <q-input
            v-model="form.genre"
            label="Жанр"
            placeholder="Например, Фантастика"
            outlined
            :rules="genreRules"
          />
          <q-input
            v-model="form.pages"
            label="Страниц"
            type="number"
            outlined
            :rules="pagesRules"
          />
          <q-checkbox v-model="form.read" label="Прочитана" />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Отмена" v-close-popup />
          <q-btn color="primary" label="Добавить" type="submit" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.dialog-card {
  min-width: 340px;
}
</style>
