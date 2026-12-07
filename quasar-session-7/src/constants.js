export const PASS_GRADE = 60
export const MAX_GRADE = 100
export const GRADE_BOOST_STEP = 5

export function isStudentPassed(grade) {
  return grade >= PASS_GRADE
}

export function getStudentStatus(grade) {
  return isStudentPassed(grade) ? 'Сдал' : 'Не сдал'
}
