<script setup>
import { students, isStudentPassed, getStudentStatus } from '../data/students'
</script>

<template>
  <q-page padding>
    <div class="text-h5 q-mb-md">Список студентов</div>

    <q-list bordered separator>
      <q-item
        v-for="student in students"
        :key="student.id"
        clickable
        v-ripple
        :to="{ name: 'student', params: { id: student.id } }"
      >
        <q-item-section>
          <q-item-label>{{ student.name }}</q-item-label>
          <q-item-label caption>Оценка: {{ student.grade }}</q-item-label>
        </q-item-section>

        <q-item-section side>
          <div class="row items-center q-gutter-sm">
            <q-badge
              :color="isStudentPassed(student.grade) ? 'positive' : 'negative'"
              :label="getStudentStatus(student.grade)"
            />
            <q-icon name="chevron_right" color="grey-6" />
          </div>
        </q-item-section>
      </q-item>
    </q-list>
  </q-page>
</template>
