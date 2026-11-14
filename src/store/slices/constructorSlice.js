import { createSlice } from '@reduxjs/toolkit'

const loadConstructorFromStorage = () => {
  try {
    const saved = localStorage.getItem('constructor')
    if (saved) {
      const parsed = JSON.parse(saved)
      
      // Проверяем, что step — это число от 1 до 5
      const validStep = (parsed.step >= 1 && parsed.step <= 5) ? parsed.step : 1
      
      return {
        step: validStep,
        selected: parsed.selected || {}
      }
    }
  } catch (e) {
    console.error('Ошибка загрузки конструктора:', e)
  }
  return {
    step: 1,
    selected: {} 
  }
}

const initialState = loadConstructorFromStorage()


const constructorSlice = createSlice({
  name: 'constructor',
  initialState,
  reducers: {
    // Перейти на другой шаг
    setStep: (state, action) => {
      state.step = action.payload
      localStorage.setItem('constructor', JSON.stringify(state))
    },

    // Выбрать ингредиент
    selectIngredient: (state, action) => {
      const { step, id } = action.payload
      
      // Если шаг 3 (овощи) — там можно выбрать несколько (до 3)
      if (step === 3) {
        const current = state.selected[3] || []
        if (current.includes(id)) {
          // Если уже выбран — убираем
          state.selected[3] = current.filter(item => item !== id)
        } else {
          // Если не выбран и лимит не достигнут — добавляем
          if (current.length < 3) {
            state.selected[3] = [...current, id]
          }
        }
      } else {
        // Для остальных шагов (1, 2, 4, 5) — можно выбрать только один
        state.selected[step] = id
      }
      
      localStorage.setItem('constructor', JSON.stringify(state))
    },

    // Сбросить конструктор (начать заново)
    resetConstructor: (state) => {
      state.step = 1
      state.selected = {}
      localStorage.removeItem('constructor')
    },
  },
})

export const { setStep, selectIngredient, resetConstructor } = constructorSlice.actions

export default constructorSlice.reducer