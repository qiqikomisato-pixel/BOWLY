/**
 * Форматирует вес из БД ("150г") под текущий язык.
 * ru: "150г", en: "150g"
 */
export const formatWeight = (weight, lang) => {
  if (!weight) return ''
  if (lang === 'en') {
    return weight.replace('г', 'g')
  }
  return weight
}