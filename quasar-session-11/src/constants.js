export const API_URL = import.meta.env.API_URL || 'http://localhost:3000'

export const PASS_GRADE = 60
export const MAX_GRADE = 100
export const GRADE_BOOST_STEP = 5

export const GROUP_OPTIONS = [
  { label: 'ИВТ-101', value: 'ИВТ-101' },
  { label: 'ИВТ-102', value: 'ИВТ-102' },
  { label: 'ПИ-201', value: 'ПИ-201' },
  { label: 'ПИ-202', value: 'ПИ-202' },
]

export const ENROLLMENT_STATUS_OPTIONS = [
  { label: 'Активен', value: 'active' },
  { label: 'Академический отпуск', value: 'leave' },
  { label: 'Отчислен', value: 'expelled' },
]

const ENROLLMENT_STATUS_LABELS = {
  active: 'Активен',
  leave: 'Академический отпуск',
  expelled: 'Отчислен',
}

const ENROLLMENT_STATUS_COLORS = {
  active: 'positive',
  leave: 'warning',
  expelled: 'negative',
}

export function isStudentPassed(grade) {
  return grade >= PASS_GRADE
}

export function getStudentStatus(grade) {
  return isStudentPassed(grade) ? 'Сдал' : 'Не сдал'
}

export function getEnrollmentStatusLabel(status) {
  return ENROLLMENT_STATUS_LABELS[status] ?? 'Не указан'
}

export function getEnrollmentStatusColor(status) {
  return ENROLLMENT_STATUS_COLORS[status] ?? 'grey'
}

export function getEnrollmentStatusTextColor(status) {
  return status === 'leave' ? 'dark' : 'white'
}
