import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);

  const filteredPosts = posts.filter(
    (post) =>
      (selectedTopic === "Tất cả" || post.topic === selectedTopic) &&
      (!likedOnly || post.liked)
  );

  const hasFilter = selectedTopic !== "Tất cả" || likedOnly;

  function handleAddPost(newPostData) {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newPost = {
      id: Date.now(),
      author: newPostData.author,
      topic: newPostData.topic || "Chia sẻ",
      time: formattedTime,
      content: newPostData.content,
      likes: 0,
      liked: false,
    };

    setPosts((prev) => [newPost, ...prev]);
  }

  function handleLike(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post
      )
    );
  }

  function clearFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      <Header />
      <main className="page">
        <button
          type="button"
          onClick={() => setShowForm((visible) => !visible)}
        >
          {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
        </button>

        {showForm && <CreatePostForm onAddPost={handleAddPost} />}

        <button type="button" onClick={() => setShowFeed((prev) => !prev)}>
          {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
        </button>

        {showFeed && (
          <>
            <div className="feed-controls">
              <label htmlFor="topic-filter">Chủ đề: </label>
              <select
                id="topic-filter"
                value={selectedTopic}
                onChange={(event) => setSelectedTopic(event.target.value)}
              >
                <option>Tất cả</option>
                <option>Học tập</option>
                <option>Công nghệ</option>
                <option>Chia sẻ</option>
              </select>

              <label>
                <input
                  type="checkbox"
                  checked={likedOnly}
                  onChange={(event) => setLikedOnly(event.target.checked)}
                />
                Chỉ xem bài đã thích
              </label>

              {hasFilter && (
                <button type="button" onClick={clearFilters}>
                  Xóa bộ lọc
                </button>
              )}
            </div>

            <p className="feed-count">
              Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
            </p>
            <NewsFeed posts={filteredPosts} onLike={handleLike} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

export default App;
