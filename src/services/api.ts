import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Post } from '../types/post';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:5174/' }),
  tagTypes: ['Post'],
  endpoints: (builder) => ({
    getPosts: builder.query<Post[], void>({
      query: () => 'posts',
      providesTags: (result) =>
        result
          ? [
              ...result.map((p) => ({ type: 'Post' as const, id: p.id })),
              { type: 'Post' as const, id: 'LIST' },
            ]
          : [{ type: 'Post' as const, id: 'LIST' }],
    }),
    getPost: builder.query<Post, number>({
      query: (id) => `posts/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Post', id }],
    }),

    // ⬇ создание поста (optimistic insert)
    addPost: builder.mutation<Post, Omit<Post, 'id'>>({
      query: (body) => ({
        url: 'posts',
        method: 'POST',
        body,
      }),
      async onQueryStarted(newPost, { dispatch, queryFulfilled }) {
        // временный ID для оптимистического добавления
        const tempId = -Math.floor(Math.random() * 1e6);
        const patchList = dispatch(
          api.util.updateQueryData('getPosts', undefined, (draft) => {
            draft.unshift({ id: tempId, ...newPost });
          })
        );

        try {
          const { data: created } = await queryFulfilled;
          // заменим temp-пост реальным (если список ещё в кэше)
          dispatch(
            api.util.updateQueryData('getPosts', undefined, (draft) => {
              const i = draft.findIndex((p) => p.id === tempId);
              if (i !== -1) draft[i] = created;
            })
          );
        } catch {
          patchList.undo(); // откат если сервер упал
        }
      },
      invalidatesTags: [{ type: 'Post', id: 'LIST' }],
    }),

    // ⬇ удаление поста (optimistic remove)
    deletePost: builder.mutation<void, number>({
      query: (id) => ({
        url: `posts/${id}`,
        method: 'DELETE',
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const patchList = dispatch(
          api.util.updateQueryData('getPosts', undefined, (draft) => {
            const i = draft.findIndex((p) => p.id === id);
            if (i !== -1) draft.splice(i, 1);
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchList.undo();
        }
      },
      invalidatesTags: (_res, _err, id) => [{ type: 'Post', id }, { type: 'Post', id: 'LIST' }],
    }),

    // уже была
    updatePost: builder.mutation<Post, Partial<Post> & Pick<Post, 'id'>>({
      query: ({ id, ...patch }) => ({
        url: `posts/${id}`,
        method: 'PATCH',
        body: patch,
      }),
      async onQueryStarted({ id, ...patch }, { dispatch, queryFulfilled }) {
        const p1 = dispatch(
          api.util.updateQueryData('getPost', id, (draft) => Object.assign(draft, patch))
        );
        const p2 = dispatch(
          api.util.updateQueryData('getPosts', undefined, (draft) => {
            const i = draft.findIndex((p) => p.id === id);
            if (i !== -1) draft[i] = { ...draft[i], ...patch };
          })
        );
        try { await queryFulfilled; } catch { p1.undo(); p2.undo(); }
      },
      invalidatesTags: (res) =>
        res ? [{ type: 'Post', id: res.id }, { type: 'Post', id: 'LIST' }] : [{ type: 'Post', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetPostsQuery,
  useGetPostQuery,
  useUpdatePostMutation,
  useAddPostMutation,
  useDeletePostMutation,
  usePrefetch,
} = api;
