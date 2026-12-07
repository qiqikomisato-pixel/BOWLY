import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

// Базовый запрос с автоматической подстановкой токена
const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:8000/api',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      headers.set('authorization', `Bearer ${token}`)
    }
    return headers
  },
})

// Обертка для автоматического обновления токена при 401 ошибке
const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions)

  // Если токен истек (401), пытаемся его обновить
  if (result?.error?.status === 401) {
    const refreshToken = localStorage.getItem('refreshToken')
    if (refreshToken) {
      const refreshResult = await baseQuery(
        { url: '/auth/refresh', method: 'POST', body: { refresh_token: refreshToken } },
        api, extraOptions
      )
      
      if (refreshResult?.data) {
        // Сохраняем новые токены
        localStorage.setItem('accessToken', refreshResult.data.access_token)
        localStorage.setItem('refreshToken', refreshResult.data.refresh_token)
        
        // Повторяем исходный запрос с новым токеном
        result = await baseQuery(args, api, extraOptions)
      } else {
        // Если refresh не сработал — чистим хранилище
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
      }
    }
  }
  return result
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Sets', 'Ingredients', 'User', 'Recipes', 'Orders'],
  endpoints: (builder) => ({
    // --- СУЩЕСТВУЮЩИЕ: СЕТЫ ---
    getSets: builder.query({
      query: ({ page = 1, size = 12, category = 'all', lang = 'ru' }) =>
        `/sets?page=${page}&size=${size}&category=${category}&lang=${lang}`,
      providesTags: ['Sets'],
    }),
    getSetById: builder.query({
      query: ({ id, lang = 'ru' }) => `/sets/${id}?lang=${lang}`,
      providesTags: (result, error, { id }) => [{ type: 'Sets', id }],
    }),

    // --- СУЩЕСТВУЮЩИЕ: ИНГРЕДИЕНТЫ ---
    getIngredients: builder.query({
      query: ({ lang = 'ru' }) => `/ingredients?lang=${lang}`,
      providesTags: ['Ingredients'],
    }),

    // --- СУЩЕСТВУЮЩИЕ: AUTH ---
    login: builder.mutation({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    register: builder.mutation({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    logout: builder.mutation({
      query: (allDevices = false) => ({
        url: `/auth/logout?all_devices=${allDevices}`,
        method: 'POST',
      }),
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),

    // --- НОВЫЕ: РЕЦЕПТЫ ---
    getRecipes: builder.query({
      query: () => '/recipes',
      providesTags: ['Recipes'],
    }),
    createRecipe: builder.mutation({
      query: (body) => ({ url: '/recipes', method: 'POST', body }),
      invalidatesTags: ['Recipes'],
    }),
    deleteRecipe: builder.mutation({
      query: (id) => ({ url: `/recipes/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Recipes'],
    }),

    // --- НОВЫЕ: ЗАКАЗЫ ---
    getOrders: builder.query({
      query: () => '/orders',
      providesTags: ['Orders'],
    }),
    createOrder: builder.mutation({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Orders'],
    }),

    // --- НОВЫЕ: ПРОФИЛЬ ---
    updateProfile: builder.mutation({
      query: (body) => ({ url: '/users/me', method: 'PATCH', body }),
      invalidatesTags: ['User'],
    }),
  }),
})

export const {
  useGetSetsQuery,
  useGetSetByIdQuery,
  useGetIngredientsQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetMeQuery,
  // Новые хуки
  useGetRecipesQuery,
  useCreateRecipeMutation,
  useDeleteRecipeMutation,
  useGetOrdersQuery,
  useCreateOrderMutation,
  useUpdateProfileMutation,
} = api