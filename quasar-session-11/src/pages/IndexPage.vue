<script setup>
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '../stores/students'
import { isStudentPassed, getStudentStatus } from '../constants'

const store = useStudentsStore()
const {
  students,
  total,
  average,
  passedCount,
  failedCount,
  bestStudent,
  loading,
  loaded,
  error,
  busy,
} = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <div class="row items-center justify-between q-mb-md q-gutter-sm">
      <div class="text-h5">Управление студентами</div>

      <q-btn
        color="primary"
        icon="people"
        label="К таблице"
        :to="{ name: 'students' }"
      />
    </div>

    <div v-if="loading" class="row justify-center q-my-xl">
      <q-spinner color="primary" size="40px" />
    </div>

    <q-card v-else-if="!loaded" flat bordered class="q-pa-lg text-center">
      <q-icon name="cloud_off" size="40px" color="grey-6" class="q-mb-sm" />
      <div class="text-subtitle1 q-mb-xs">
        {{ error ? 'Сервер API недоступен' : 'Данные ещё не загружены' }}
      </div>
      <div class="text-body2 text-muted q-mb-md">
        {{ error || 'Нажмите «Повторить загрузку», чтобы запросить список студентов.' }}
      </div>
      <q-btn
        color="primary"
        icon="refresh"
        label="Повторить загрузку"
        :loading="loading"
        :disable="busy"
        @click="store.loadStudents()"
      />
    </q-card>

    <div v-else>
      <div class="row q-col-gutter-md q-mb-md">
      <div class="col-6 col-sm-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-muted">Всего студентов</div>
            <div class="text-h5 text-weight-bold q-mt-xs">{{ total }}</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-6 col-sm-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-muted">Средний балл</div>
            <div class="text-h5 text-weight-bold text-primary q-mt-xs">
              {{ average }}
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-6 col-sm-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-muted">Сдали</div>
            <div class="text-h5 text-weight-bold text-positive q-mt-xs">
              {{ passedCount }}
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-6 col-sm-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-muted">Не сдали</div>
            <div class="text-h5 text-weight-bold text-negative q-mt-xs">
              {{ failedCount }}
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <q-card flat bordered class="q-mb-md">
      <q-card-section>
        <div class="text-overline text-muted">Лучший студент</div>
        <template v-if="bestStudent">
          <div class="text-h6">
            {{ bestStudent.name }}
            <q-badge color="positive" class="q-ml-sm" :label="bestStudent.grade" />
          </div>
        </template>
        <div v-else class="text-body1 text-muted">
          Список студентов пуст
        </div>
      </q-card-section>
    </q-card>

    <q-card flat bordered>
      <q-card-section>
        <div class="text-h6">Список студентов</div>
      </q-card-section>

      <q-separator />

      <q-list v-if="students.length" separator>
        <q-item
          v-for="student in students"
          :key="student.id"
          clickable
          v-ripple
          :to="{ name: 'student', params: { id: student.id } }"
        >
          <q-item-section>
            <q-item-label>{{ student.name }}</q-item-label>
            <q-item-label caption>
              Оценка: {{ student.grade }}
            </q-item-label>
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

      <q-card-section v-else class="text-center text-muted q-pa-lg">
        Студентов пока нет. Добавьте их в таблице студентов.
      </q-card-section>
    </q-card>
    </div>
  </q-page>
</template>
