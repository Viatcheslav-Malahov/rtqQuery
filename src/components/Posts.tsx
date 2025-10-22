import { useGetPostsQuery, usePrefetch, useDeletePostMutation } from '../services/api';
import { Link } from 'react-router-dom';
import NewPost from './NewPost';

export default function Posts() {
  const { data, isLoading, isFetching, isError, refetch } = useGetPostsQuery();
  const prefetchPost = usePrefetch('getPost', { ifOlderThan: 10 });
  const [deletePost, { isLoading: deleting }] = useDeletePostMutation();

  if (isLoading) { /* ...скелетоны как раньше... */ }

  if (isError) { /* ...рендер ошибки как раньше... */ }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <h2 className="m-0 text-2xl font-semibold">Посты</h2>
        {isFetching && <small className="text-gray-500">обновляем…</small>}
        <button
          onClick={() => refetch()}
          className="ml-auto inline-flex items-center rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white hover:bg-gray-700"
        >
          Обновить
        </button>
      </div>

      {/* форма добавления */}
      <NewPost />

      <ul className="space-y-4">
        {data?.map((p, index) => (
          <li key={p.id} className="flex items-start justify-between rounded-lg border p-4 hover:shadow-sm">
            <div className="pr-4">
              <Link
                to={`/posts/${p.id}`}
                onMouseEnter={() => prefetchPost(p.id)}
                className="font-semibold hover:underline"
              >
                #{index} {p.title}
              </Link>
              <p className="mt-1 text-gray-600">{p.body}</p>
            </div>
            <button
              onClick={() => deletePost(p.id)}
              disabled={deleting}
              className="h-9 shrink-0 rounded-md border px-3 text-sm hover:bg-gray-50 disabled:opacity-60"
              title="Удалить пост"
            >
              Удалить
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
