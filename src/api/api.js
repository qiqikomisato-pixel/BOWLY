import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:8000/api', // <-- Адрес нашего бэкенда
    credentials: 'include',
  }),
  tagTypes: ['Sets', 'Ingredients', 'User'],
  endpoints: (builder) => ({
    // Получить все сеты
    getSets: builder.query({
      query: ({ page = 1, size = 12, category = 'all' }) => 
        `/sets?page=${page}&size=${size}&category=${category}`,
      providesTags: ['Sets'],
    }),
    getSetById: builder.query({
      query: (id) => `/sets/${id}`,
      providesTags: (result, error, id) => [{ type: 'Sets', id }],
    }),
  }),
})

export const { useGetSetsQuery , useGetSetByIdQuery} = api