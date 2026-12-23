import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { PASS_GRADE, MAX_GRADE, GRADE_BOOST_STEP } from '../constants'
import {
  getStudents,
  createStudent,
  patchStudent,
  deleteStudent,
} from '../api/students'
import { errorMessage } from '../api/index'

export const useStudentsStore = defineStore('students', () => {
  const students = ref([])
  const loading = ref(false)
  const saving = ref(false)
  const loaded = ref(false)
  const error = ref('')

  const total = computed(() => students.value.length)

  const average = computed(() => {
    if (!total.value) return 0
    const sum = students.value.reduce((acc, s) => acc + s.grade, 0)
    return Math.round(sum / total.value)
  })

  const passedCount = computed(
    () => students.value.filter((s) => s.grade >= PASS_GRADE).length,
  )

  const failedCount = computed(
    () => students.value.filter((s) => s.grade < PASS_GRADE).length,
  )

  const bestStudent = computed(() => {
    if (!students.value.length) return null
    return students.value.reduce(
      (best, student) => (student.grade > best.grade ? student : best),
      students.value[0],
    )
  })

  const busy = computed(() => loading.value || saving.value)

  async function loadStudents() {
    if (busy.value) return false
    loading.value = true
    error.value = ''
    try {
      students.value = await getStudents()
      loaded.value = true
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  async function mutate(task) {
    if (busy.value || !loaded.value) return false
    saving.value = true
    error.value = ''
    try {
      await task()
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      saving.value = false
    }
  }

  function addStudent(student) {
    return mutate(async () => {
      const created = await createStudent(student)
      students.value.push(created)
    })
  }

  function updateStudent(id, student) {
    return mutate(async () => {
      const updated = await patchStudent(id, student)
      students.value = students.value.map((s) => (s.id === id ? updated : s))
    })
  }

  function removeStudent(id) {
    return removeStudents([id])
  }

  function removeStudents(ids) {
    return mutate(async () => {
      for (const id of ids) {
        await deleteStudent(id)
        students.value = students.value.filter((s) => s.id !== id)
      }
    })
  }

  async function increaseGrade(id, step = GRADE_BOOST_STEP) {
    const student = students.value.find((s) => s.id === id)
    if (!student) return null
    const nextGrade = Math.min(MAX_GRADE, student.grade + step)
    if (nextGrade === student.grade) {
      return { ok: true, updated: false, grade: nextGrade }
    }
    const ok = await updateStudent(id, { grade: nextGrade })
    return { ok, updated: ok, grade: nextGrade }
  }

  return {
    students,
    loading,
    saving,
    loaded,
    error,
    busy,
    total,
    average,
    passedCount,
    failedCount,
    bestStudent,
    loadStudents,
    addStudent,
    updateStudent,
    removeStudent,
    removeStudents,
    increaseGrade,
  }
})
