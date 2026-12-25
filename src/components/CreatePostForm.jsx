import { useState } from "react";

function CreatePostForm({ onAddPost }) {
  const [author, setAuthor] = useState("");
  const [topic, setTopic] = useState("");
  const [content, setContent] = useState("");

  function sanitizeText(value) {
    return value.replace(/<[^>]*>/g, "").trim();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanAuthor = sanitizeText(author);
    const cleanTopic = sanitizeText(topic);
    const cleanContent = sanitizeText(content);
    if (!cleanAuthor || !cleanContent) return;

    try {
      await onAddPost({
        author: cleanAuthor,
        topic: cleanTopic,
        content: cleanContent
      });

      setAuthor("");
      setTopic("");
      setContent("");
    } catch {
      return;
    }
  }

  return (
    <form className="post-card create-post-form" onSubmit={handleSubmit}>
      <h2>Tạo bài viết mới</h2>
      <input
        type="text"
        placeholder="Tên của bạn"
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
      />
      <input
        type="text"
        placeholder="Chủ đề (tuỳ chọn)"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
      />
      <textarea
        placeholder="Bạn đang nghĩ gì?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
      />
      <button type="submit">Đăng bài</button>
    </form>
  );
}

export default CreatePostForm;
