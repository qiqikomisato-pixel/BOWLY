// Проверка формата email (простая, но рабочая)
export const isValidEmail = (email) => {
  // Регулярное выражение: что-то@что-то.что-то
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const isValidPhone = (phone) => {
  if (!phone) return true // пустой — ок (поле необязательное)
  const cleaned = phone.replace(/[\s-]/g, '')
  return /^\+?\d{10,15}$/.test(cleaned)
}