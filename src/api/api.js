import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:8000/api',
    credentials: 'include',
  }),
  tagTypes: ['Sets', 'Ingredients', 'User'],
  endpoints: (builder) => ({
    getSets: builder.query({
      query: ({ page = 1, size = 12, category = 'all', lang = 'ru' }) =>
        `/sets?page=${page}&size=${size}&category=${category}&lang=${lang}`,
      providesTags: ['Sets'],
    }),
    getSetById: builder.query({
      query: ({ id, lang = 'ru' }) => `/sets/${id}?lang=${lang}`,
      providesTags: (result, error, { id }) => [{ type: 'Sets', id }],
    }),
    // НОВЫЙ ЭНДПОИНТ
    getIngredients: builder.query({
      query: ({ step = null, lang = 'ru' }) => {
        const params = new URLSearchParams({ lang })
        if (step) params.append('step', step)
        return `/ingredients?${params.toString()}`
      },
      providesTags: ['Ingredients'],
    }),
  }),
})

export const { useGetSetsQuery, useGetSetByIdQuery, useGetIngredientsQuery } = api