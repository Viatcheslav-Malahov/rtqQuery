import { useParams, useNavigate } from 'react-router-dom';
import { useGetPostQuery, useDeletePostMutation } from '../services/api';

export default function PostDetail() {
    const { id } = useParams<{ id: string }>();
    const postId = Number(id);
    const nav = useNavigate();
    const { data, isFetching } = useGetPostQuery(postId);
    const [deletePost, { isLoading: isDeleting }] = useDeletePostMutation();

    // ...loading/error как раньше...

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">
                    Пост #{data?.id} {isFetching && <small className="text-gray-500">(обновляем…)</small>}
                </h2>
                <button
                    onClick={async () => {
                        if (!data) return;
                        await deletePost(data.id).unwrap();
                        nav('/');
                    }}
                    disabled={isDeleting}
                    className="rounded-md border px-3 py-2 hover:bg-gray-50 disabled:opacity-60"
                >
                    {isDeleting ? 'Удаляем…' : 'Удалить'}
                </button>
            </div>

            {/* карточка и форма редактирования — как раньше */}
            {/* ... */}
        </div>
    );
}
