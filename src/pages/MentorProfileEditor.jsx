import React, { useRef, useState } from "react";
import { supabase } from "../../js/supabase.js";

function MentorProfileEditor({ user, profile, onSaved }) {
  const fileInput = useRef(null);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState(profile?.full_name || "");
  const [gender, setGender] = useState(profile?.gender || "");
  const [birthDate, setBirthDate] = useState(
    profile?.birth_date || ""
  );
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function openEditor() {
    setName(profile?.full_name || "");
    setGender(profile?.gender || "");
    setBirthDate(profile?.birth_date || "");
    setPhoto(null);
    setPreview("");
    setMessage("");
    setOpen(true);
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Gunakan foto JPG, PNG, atau WEBP.");
      event.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setMessage("Ukuran foto maksimal 3 MB.");
      event.target.value = "";
      return;
    }

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!name.trim()) {
      setMessage("Nama pembimbing wajib diisi.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      let photoPath = profile?.profile_photo_path || null;

      if (photo) {
        const extension = photo.name.split(".").pop().toLowerCase();
        const filePath = `${user.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("mentor-photos")
          .upload(filePath, photo, {
            cacheControl: "3600",
            upsert: false,
            contentType: photo.type
          });

        if (uploadError) throw uploadError;

        photoPath = filePath;
      }

      const { error: updateError } = await supabase
        .from("user_profiles")
        .update({
          full_name: name.trim(),
          gender: gender || null,
          birth_date: birthDate || null,
          profile_photo_path: photoPath
        })
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      await onSaved();

      setOpen(false);
      setMessage("");
    } catch (error) {
      console.error("Gagal menyimpan profil:", error);
      setMessage(error.message || "Gagal menyimpan profil.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="mentor-edit-profile"
        onClick={openEditor}
      >
        Edit Profil
      </button>

      {open && (
        <div
          className="mentor-editor-overlay"
          onClick={() => !loading && setOpen(false)}
        >
          <section
            className="mentor-editor-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mentor-editor-heading">
              <div>
                <span className="mentor-eyebrow">
                  PENGATURAN AKUN
                </span>
                <h2>Edit Profil Pembimbing</h2>
              </div>

              <button
                type="button"
                className="mentor-editor-close"
                disabled={loading}
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="mentor-editor-photo">
                <div className="mentor-editor-avatar">
                  {preview ? (
                    <img src={preview} alt="Pratinjau foto" />
                  ) : profile?.photoUrl ? (
                    <img src={profile.photoUrl} alt="Foto pembimbing" />
                  ) : (
                    <span>AR</span>
                  )}
                </div>

                <div>
                  <strong>Foto Profil</strong>
                  <p>JPG, PNG, atau WEBP · Maksimal 3 MB</p>

                  <button
                    type="button"
                    className="mentor-photo-button"
                    onClick={() => fileInput.current?.click()}
                  >
                    Pilih Foto
                  </button>

                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={handlePhotoChange}
                  />
                </div>
              </div>

              <label htmlFor="mentor-name">Nama Lengkap</label>
              <input
                id="mentor-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />

              <label htmlFor="mentor-gender">Jenis Kelamin</label>
              <select
                id="mentor-gender"
                value={gender}
                onChange={(event) => setGender(event.target.value)}
              >
                <option value="">Pilih jenis kelamin</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>

              <label htmlFor="mentor-birthdate">Tanggal Lahir</label>
              <input
                id="mentor-birthdate"
                type="date"
                value={birthDate}
                onChange={(event) => setBirthDate(event.target.value)}
              />

              {message && (
                <p className="mentor-editor-message" role="alert">
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="mentor-editor-save"
                disabled={loading}
              >
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

export default MentorProfileEditor;
