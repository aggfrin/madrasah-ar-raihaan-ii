import React, { useState } from "react";
import { supabase } from "../../js/supabase.js";

function AnnouncementManager({ announcements = [], onRefresh }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function openCreate() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setMessage("");
    setIsOpen(true);
  }

  function openEdit(item) {
    setEditingId(item.id);
    setTitle(item.title || "");
    setContent(item.content || "");
    setMessage("");
    setIsOpen(true);
  }

  function closeForm() {
    if (loading) return;
    setIsOpen(false);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      setMessage("Judul dan isi pengumuman wajib diisi.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const payload = {
        title: title.trim(),
        content: content.trim()
      };

      let result;

      if (editingId !== null) {
        result = await supabase
          .from("announcements")
          .update(payload)
          .eq("id", editingId);
      } else {
        result = await supabase
          .from("announcements")
          .insert(payload);
      }

      if (result.error) throw result.error;

      setIsOpen(false);
      setEditingId(null);
      setTitle("");
      setContent("");

      await onRefresh?.();
    } catch (error) {
      console.error("Announcement save error:", error);
      setMessage(error.message || "Gagal menyimpan pengumuman.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Apakah Anda yakin ingin menghapus pengumuman ini?"
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase
        .from("announcements")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await onRefresh?.();
    } catch (error) {
      console.error("Announcement delete error:", error);
      setMessage(error.message || "Gagal menghapus pengumuman.");
    } finally {
      setLoading(false);
    }
  }

  function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  return (
    <section className="announcement-manager">
      <div className="announcement-manager-heading">
        <div>
          <span className="mentor-eyebrow">INFORMASI MADRASAH</span>
          <h2>Pengumuman Terbaru</h2>
        </div>

        <button
          type="button"
          className="announcement-add-button"
          onClick={openCreate}
        >
          + Buat Pengumuman
        </button>
      </div>

      {message && (
        <div className="announcement-manager-message" role="alert">
          {message}
        </div>
      )}

      {announcements.length > 0 ? (
        <div className="mentor-announcement-list">
          {announcements.map((item) => (
            <article className="mentor-announcement" key={item.id}>
              <span className="announcement-mark">✦</span>

              <div className="announcement-manager-content">
                <h3>{item.title}</h3>
                <p>{item.content}</p>
                <small>{formatDate(item.created_at)}</small>

                <div className="announcement-manager-actions">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="announcement-delete-button"
                    disabled={loading}
                    onClick={() => handleDelete(item.id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mentor-empty">
          Belum ada pengumuman. Silakan buat pengumuman pertama.
        </div>
      )}

      {isOpen && (
        <div className="announcement-modal-overlay">
          <div
            className="announcement-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="announcement-modal-title"
          >
            <div className="announcement-modal-heading">
              <h2 id="announcement-modal-title">
                {editingId !== null
                  ? "Edit Pengumuman"
                  : "Buat Pengumuman"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                disabled={loading}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="announcement-title">Judul Pengumuman</label>
              <input
                id="announcement-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Masukkan judul pengumuman"
                maxLength={150}
                required
              />

              <label htmlFor="announcement-content">Isi Pengumuman</label>
              <textarea
                id="announcement-content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Tuliskan informasi pengumuman..."
                rows={6}
                required
              />

              {message && (
                <div className="announcement-manager-message">
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="announcement-save-button"
                disabled={loading}
              >
                {loading ? "Menyimpan..." : "Simpan Pengumuman"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default AnnouncementManager;
