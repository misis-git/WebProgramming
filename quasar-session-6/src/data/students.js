export const PASS_GRADE = 60

export const students = [
  { id: 1, name: 'Алия Иванова', grade: 85 },
  { id: 2, name: 'Борис Петров', grade: 92 },
  { id: 3, name: 'Вера Сидорова', grade: 54 },
]

export function isStudentPassed(grade) {
  return grade >= PASS_GRADE
}

export function getStudentStatus(grade) {
  return isStudentPassed(grade) ? 'Сдал' : 'Не сдал'
}
