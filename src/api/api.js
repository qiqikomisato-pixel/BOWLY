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
      // Добавили lang в деструктуризацию и в URL
      query: ({ page = 1, size = 12, category = 'all', lang = 'ru' }) => 
        `/sets?page=${page}&size=${size}&category=${category}&lang=${lang}`,
      providesTags: ['Sets'],
    }),
    getSetById: builder.query({
      // Теперь принимаем объект { id, lang } вместо просто id
      query: ({ id, lang = 'ru' }) => `/sets/${id}?lang=${lang}`,
      providesTags: (result, error, { id }) => [{ type: 'Sets', id }],
    }),
  }),
})

export const { useGetSetsQuery, useGetSetByIdQuery } = api