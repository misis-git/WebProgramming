<script setup>
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center text-center q-pa-md">
        <div>
          <div class="text-h2 text-weight-bold text-primary">404</div>
          <div class="text-h6 q-mt-sm q-mb-md">Страница не найдена</div>
          <q-btn
            color="primary"
            icon="home"
            label="Вернуться в каталог"
            unelevated
            no-caps
            :to="{ name: 'movies' }"
          />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>
