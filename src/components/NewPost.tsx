import { useState } from 'react';
import { useAddPostMutation } from '../services/api';

export default function NewPost() {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [addPost, { isLoading }] = useAddPostMutation();

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!title.trim() || !body.trim()) return;
        try {
            await addPost({ title, body, userId: 1 }).unwrap();
            setTitle('');
            setBody('');
        } catch {
            alert('Не удалось добавить пост');
        }
    }

    return (
        <form onSubmit={onSubmit} className="mb-6 rounded-lg border p-4">
            <h3 className="mb-2 font-semibold">Новый пост</h3>
            <input
                className="mb-2 w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-gray-400"
                placeholder="Заголовок"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
                className="mb-3 w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-gray-400"
                placeholder="Текст"
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
            />
            <button
                type="submit"
                disabled={isLoading || !title.trim() || !body.trim()}
                className="inline-flex items-center rounded-md bg-gray-900 px-3 py-2 text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isLoading ? 'Добавляем…' : 'Добавить'}
            </button>
        </form>
    );
}
