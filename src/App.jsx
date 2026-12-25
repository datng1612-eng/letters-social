import { useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import NewsFeed from './components/NewsFeed';
import CreatePostForm from './components/CreatePostForm';
import { initialPosts } from './data/posts';
import { getPosts, sendPost } from './services/postServices';
import './App.css';

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('Tất cả');
  const [likedOnly, setLikedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function loadPosts() {
      try {
        setLoading(true);
        setError('');
        const apiPosts = await getPosts(controller.signal);
        setPosts(current => [...current, ...apiPosts]);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadPosts();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.title = `Letters Social Mini - ${posts.length} bài viết`;
  }, [posts.length]);

  function handleLike(id) {
    setPosts(current => current.map(post => post.id === id
      ? { ...post, liked: !post.liked,
          likes: post.likes + (post.liked ? -1 : 1) }
      : post));
  }

  async function handleAddPost(newPost) {
    try {
      setSending(true);
      setSendError('');
      await sendPost(newPost);
      const localPost = {
        id: `local-${Date.now()}`,
        ...newPost, likes: 0, liked: false, comments: []
      };
      setPosts(current => [localPost, ...current]);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic('Tất cả');
      setLikedOnly(false);
    } catch (err) {
      setSendError(err.message);
      throw err;
    } finally {
      setSending(false);
    }
  }

  const filteredPosts = posts.filter(post =>
    (selectedTopic === 'Tất cả' || post.topic === selectedTopic) &&
    (!likedOnly || post.liked)
  );

  return (
    <>
      <Header />
      <main className="container">
        <div className="toolbar">
          <button type="button" onClick={() => setShowForm(v => !v)}>
            {showForm ? 'Đóng biểu mẫu' : 'Tạo bài viết'}
          </button>
          <button type="button" onClick={() => setShowFeed(v => !v)}>
            {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
          </button>
        </div>

        {showForm && (
          <div>
            {sending && <p>Đang gửi bài viết...</p>}
            {sendError && <p role="alert">{sendError}</p>}
            <CreatePostForm onAddPost={handleAddPost} />
          </div>
        )}

        <div className="filters">
          <label htmlFor="topic-filter">Chủ đề: </label>
          <select id="topic-filter" value={selectedTopic}
            onChange={e => setSelectedTopic(e.target.value)}>
            <option>Tất cả</option>
            <option>Học tập</option>
            <option>Công nghệ</option>
            <option>Chia sẻ</option>
          </select>
          <label>
            <input type="checkbox" checked={likedOnly}
              onChange={e => setLikedOnly(e.target.checked)} />
            Chỉ xem bài đã thích
          </label>
        </div>

        {loading && <p role="status">Đang tải bài viết từ API...</p>}
        {error && <p role="alert">{error}. Đang dùng dữ liệu mẫu.</p>}
        {showFeed && (
          <NewsFeed posts={filteredPosts} onLike={handleLike} />
        )}
      </main>
      <Footer />
    </>
  );
}
export default App;