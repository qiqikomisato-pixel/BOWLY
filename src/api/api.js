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
        // Если refresh не сработал — чистим хранилище и Redux
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        api.dispatch({ type: 'auth/clearCredentials' })
      }
    } else {
      // Нет refresh токена — чистим всё
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      api.dispatch({ type: 'auth/clearCredentials' })
    }
  }
  return result
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Sets', 'Ingredients', 'User', 'Recipes', 'Orders', 'AdminOrders', 'AdminUsers'],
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
      invalidatesTags: ['User', 'Recipes', 'Orders'],
    }),
    register: builder.mutation({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      invalidatesTags: ['User', 'Recipes', 'Orders'],
    }),
    logout: builder.mutation({
      query: (allDevices = false) => ({
        url: `/auth/logout?all_devices=${allDevices}`,
        method: 'POST',
      }),
      invalidatesTags: ['User', 'Recipes', 'Orders'],
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),
    updateProfile: builder.mutation({
      query: (body) => ({ url: '/auth/me', method: 'PATCH', body }),
      invalidatesTags: ['User'],
    }),

    // --- РЕЦЕПТЫ ---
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
    getRecipeById: builder.query({
      query: (id) => `/recipes/${id}`,
      providesTags: (result, error, id) => [{ type: 'Recipes', id }],
    }),
    updateRecipe: builder.mutation({
      query: ({ id, ...body }) => ({ 
        url: `/recipes/${id}`, 
        method: 'PATCH', 
        body 
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Recipes', id: arg.id },
        'Recipes'
      ],
    }),

    // --- ЗАКАЗЫ ---
    getOrders: builder.query({
      query: () => '/orders',
      providesTags: ['Orders'],
    }),
    createOrder: builder.mutation({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Orders'],
    }),
    getOrderById: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: (result, error, id) => [{ type: 'Orders', id }],
    }),

    // --- АДМИН ---
    adminDeleteUser: builder.mutation({
      query: (userId) => ({
        url: `/admin/users/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminUsers'],
    }),
    adminGetSets: builder.query({
      query: () => '/admin/sets',
      providesTags: ['Sets'],
    }),
    adminGetOrders: builder.query({
      query: () => '/admin/orders',
      providesTags: ['AdminOrders'],
    }),
    adminChangeOrderStatus: builder.mutation({
      query: ({ orderId, status }) => ({
        url: `/admin/orders/${orderId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['AdminOrders', 'Orders'],
    }),
    adminGetUsers: builder.query({
      query: () => '/admin/users',
      providesTags: ['AdminUsers'],
    }),
    adminDeleteSet: builder.mutation({
      query: (setId) => ({
        url: `/admin/sets/${setId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Sets'],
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
  useGetRecipesQuery,
  useCreateRecipeMutation,
  useDeleteRecipeMutation,
  useGetOrdersQuery,
  useCreateOrderMutation,
  useGetRecipeByIdQuery,
  useUpdateRecipeMutation,
  useGetOrderByIdQuery,
  useUpdateProfileMutation,
  useAdminGetOrdersQuery,
  useAdminChangeOrderStatusMutation,
  useAdminGetUsersQuery,
  useAdminDeleteSetMutation,
  useAdminGetSetsQuery,
  useAdminDeleteUserMutation,
} = api