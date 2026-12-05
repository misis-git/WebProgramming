<template>
  <q-page padding>
    <q-card flat bordered class="about-card">
      <q-card-section>
        <div class="text-h5 q-mb-sm">О проекте «Студенты»</div>
        <p class="text-body1 q-mb-none">
          Приложение для просмотра списка студентов, поиска по имени и работы с
          карточками учащихся.
        </p>
      </q-card-section>

      <q-separator />

      <q-card-actions class="q-pa-md">
        <q-btn
          color="primary"
          icon="home"
          label="На главную"
          to="/"
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<style scoped>
.about-card {
  max-width: 720px;
}
</style>
