import { Routes, Route, Link } from 'react-router-dom';
import Posts from './components/Posts';
import PostDetail from './components/PostDetail';

export default function App() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <header className="mb-6">
        <Link to="/" className="text-xl font-semibold hover:underline">
          RTK Query Demo
        </Link>
      </header>

      <Routes>
        <Route path="/" element={<Posts />} />
        <Route path="/posts/:id" element={<PostDetail />} />
      </Routes>
    </main>
  );
}
