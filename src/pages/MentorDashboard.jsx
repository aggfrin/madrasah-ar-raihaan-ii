import MentorProfileEditor from "./MentorProfileEditor.jsx";
import AnnouncementManager from "./AnnouncementManager.jsx";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { supabase } from "../../js/supabase.js";
import { useAuth } from "../../js/app.js";

import "./MentorDashboard.css";

const MENU = [
  {
    title: "Data Santri",
    description: "Kelola data dan profil santri",
    icon: "👥",
    href: "/data-siswa.html"
  },
  {
    title: "Hubungkan Akun",
    description: "Hubungkan akun santri dengan wali",
    icon: "🔗",
    href: "/data-siswa.html"
  },
  {
    title: "Absensi",
    description: "Pantau kehadiran santri",
    icon: "📋",
    href: "/absen.html"
  },
  {
    title: "Nilai Akademik",
    description: "Penilaian dan evaluasi santri",
    icon: "📚",
    href: "/nilai.html"
  },
  {
    title: "Administrasi",
    description: "Infaq dan pembayaran",
    icon: "💰",
    href: "/administrasi.html"
  },
  {
    title: "Hafalan",
    description: "Perkembangan hafalan santri",
    icon: "📖",
    href: "/hafalan.html"
  }
];

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("") || "AR";
}

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function MentorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [profile, setProfile] = useState(null);
  const [students, setStudents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [duties, setDuties] = useState([]);

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedStudent, setSelectedStudent] = useState(null);
const [studentMemorization, setStudentMemorization] = useState([]);
const [previewLoading, setPreviewLoading] = useState(false);
const [previewError, setPreviewError] = useState("");

  useEffect(() => {
    if (user) loadDashboard();
  }, [user]);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const { data: isMentor, error: mentorError } =
        await supabase.rpc("is_active_mentor");

      if (mentorError) throw mentorError;

      if (isMentor !== true) {
        navigate("/index.html", { replace: true });
        return;
      }

      await Promise.all([
        loadProfile(),
        loadStudents(),
        loadAnnouncements(),
        loadSchedules(),
        loadDuties()
      ]);
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(err.message || "Gagal memuat dashboard.");
    } finally {
      setLoading(false);
    }
  }

  async function loadProfile() {
    const { data, error } = await supabase
      .from("user_profiles")
      .select("user_id, full_name, gender, birth_date, profile_photo_path")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    let photoUrl = "";

    if (data?.profile_photo_path) {
      const { data: photo } = supabase.storage
        .from("mentor-photos")
        .getPublicUrl(data.profile_photo_path);

      photoUrl = photo?.publicUrl || "";
    }

    setProfile({
      ...data,
      photoUrl,
      bio: user.user_metadata?.bio || ""
    });
  }

  async function loadStudents() {
    const { data, error } = await supabase
      .from("students")
      .select(`
        id,
        full_name,
        gender,
        profile_photo_path,
        status,
        level_id,
        class_id,
        levels(level_name),
        classes(class_name)
      `)
      .order("full_name");

    if (error) throw error;

   const studentsWithPhotos = (data || []).map((student) => {
  let photoUrl = "";

  if (student.profile_photo_path) {
    const { data: photo } = supabase.storage
      .from("student-photos")
      .getPublicUrl(student.profile_photo_path);

    photoUrl = photo?.publicUrl || "";
  }

  return {
    ...student,
    photoUrl
  };
});

setStudents(studentsWithPhotos);
  }

  async function loadAnnouncements() {
    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    setAnnouncements(data || []);
  }

  async function loadSchedules() {
    const { data, error } = await supabase
      .from("schedules")
      .select(`
        *,
        classes(class_name),
        subjects(subject_name)
      `);

    if (error) throw error;

    setSchedules(data || []);
  }

  async function loadDuties() {
    const { data, error } = await supabase
      .from("student_duty_schedules")
      .select(`
        *,
        students(full_name),
        classes(class_name)
      `);

    if (error) throw error;

    setDuties(data || []);
  }

  async function handleLogout() {
    try {
      await logout();
      navigate("/index.html", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);
      setError("Gagal keluar dari akun.");
    }
  }

  function openLegacyPage(href) {
    window.location.href = href;
  }
async function openStudentPreview(student) {
  setSelectedStudent(student);
  setStudentMemorization([]);
  setPreviewError("");
  setPreviewLoading(true);

  try {
    const { data, error } = await supabase
      .from("memorization_records")
      .select("material, progress")
      .eq("student_id", student.id);

    if (error) throw error;

    setStudentMemorization(data || []);
  } catch (err) {
    console.error("Gagal memuat hafalan:", err);
    setPreviewError("Data hafalan belum dapat dimuat.");
  } finally {
    setPreviewLoading(false);
  }
}

function closeStudentPreview() {
  setSelectedStudent(null);
  setStudentMemorization([]);
  setPreviewError("");
}
  if (loading) {
    return (
      <div className="mentor-loading">
        <div className="mentor-spinner" />
        <p>Menyiapkan ruang pembimbing...</p>
      </div>
    );
  }

  return (
    <main className="mentor-dashboard">
      <header className="mentor-topbar">
        <a className="mentor-brand" href="/dashboard">
          <span className="mentor-brand-mark">AR</span>
          <span>
            <strong>Ar-Raihaan II</strong>
            <small>Ruang Pembimbing</small>
          </span>
        </a>

        <div className="mentor-top-actions">
          <span className="mentor-role">PEMBIMBING</span>

          <button
            className="mentor-logout"
            onClick={handleLogout}
          >
            Keluar
          </button>
        </div>
      </header>

      <div className="mentor-content">
        {error && (
          <div className="mentor-error" role="alert">
            {error}
            <button onClick={loadDashboard}>Coba lagi</button>
          </div>
        )}

        <section className="mentor-welcome">
          <div>
            <span className="mentor-eyebrow">
              MADRASAH DINIYAH
            </span>

            <h1>
              Assalamu'alaikum,
              <br />
              <span>{profile?.full_name || "Pembimbing"}</span>
            </h1>

            <p>
              Selamat datang di ruang pengelolaan akademik
              MADRASAH AR-RAIHAAN II.
            </p>
          </div>

          <div className="mentor-welcome-decoration">بِسْمِ اللَّهِ</div>
        </section>

        <section className="mentor-profile-section">
          <div className="mentor-profile-card">
            <div className="mentor-avatar">
              {profile?.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt="Foto pembimbing"
                />
              ) : (
                <span>{getInitials(profile?.full_name)}</span>
              )}
            </div>

            <div className="mentor-profile-info">
              <span className="mentor-eyebrow">
                PROFIL PEMBIMBING
              </span>

              <h2>{profile?.full_name || "Nama Pembimbing"}</h2>

              <p>
                {profile?.gender || "Pembimbing"}
                {profile?.birth_date
                  ? ` · ${formatDate(profile.birth_date)}`
                  : ""}
              </p>

              {profile?.bio && (
                <p className="mentor-bio">{profile.bio}</p>
              )}
            </div>

          <div className="mentor-profile-actions">
              <div className="mentor-profile-status">
                <span className="status-dot" />
                Aktif
              </div>

             <MentorProfileEditor
  user={user}
  profile={profile}
  onSaved={loadProfile}
/>

<button
  type="button"
  className="mentor-lite-button"
  onClick={() => window.location.href = "/pembimbing.html"}
>
  <span>▤</span>
  TAMPILAN LITE
  <span>↗</span>
</button>
            </div>
          </div>
        </section>

        <section className="mentor-stat-grid">
          <article className="mentor-stat-card">
            <span className="stat-icon">👨‍🎓</span>
            <div>
              <strong>{students.length}</strong>
              <span>Total Santri</span>
            </div>
          </article>

          <article className="mentor-stat-card">
            <span className="stat-icon">📢</span>
            <div>
              <strong>{announcements.length}</strong>
              <span>Pengumuman</span>
            </div>
          </article>

          <article className="mentor-stat-card">
            <span className="stat-icon">📅</span>
            <div>
              <strong>{schedules.length}</strong>
              <span>Jadwal Kegiatan</span>
            </div>
          </article>
        </section>

        <nav className="mentor-tabs">
          <button
            className={activeTab === "overview" ? "active" : ""}
            onClick={() => setActiveTab("overview")}
          >
            Ringkasan
          </button>

          <button
            className={activeTab === "students" ? "active" : ""}
            onClick={() => setActiveTab("students")}
          >
            Santri
          </button>

          <button
            className={activeTab === "schedules" ? "active" : ""}
            onClick={() => setActiveTab("schedules")}
          >
            Jadwal
          </button>
        </nav>

        {activeTab === "overview" && (
          <>
            <section className="mentor-section">
              <div className="mentor-section-heading">
                <div>
                  <span className="mentor-eyebrow">AKSES CEPAT</span>
                  <h2>Ruang Pengelolaan</h2>
                </div>
              </div>

              <div className="mentor-menu-grid">
                {MENU.map((item) => (
                  <button
                    key={item.href}
                    className="mentor-menu-card"
                    onClick={() => openLegacyPage(item.href)}
                  >
                    <span className="menu-icon">{item.icon}</span>
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                    <span className="menu-arrow">↗</span>
                  </button>
                ))}
              </div>
            </section>

         <AnnouncementManager
  announcements={announcements}
  onRefresh={loadAnnouncements}
/>
          </>
        )}

        {activeTab === "students" && (
          <section className="mentor-section">
            <div className="mentor-section-heading">
              <div>
                <span className="mentor-eyebrow">DATA AKADEMIK</span>
                <h2>Santri Madrasah</h2>
              </div>

              <button
                className="mentor-primary-button"
                onClick={() => openLegacyPage("/data-siswa.html")}
              >
                Kelola Santri
              </button>
            </div>

            {students.length ? (
             <div
  className="mentor-student-grid"
  onMouseLeave={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      closeStudentPreview();
    }
  }}
>
                {students.map((student) => (
                 <button
  type="button"
  className="mentor-student-card"
  key={student.id}
 onMouseEnter={() => openStudentPreview(student)}
onMouseLeave={(event) => {
  if (!event.relatedTarget?.closest(".student-preview-panel")) {
    closeStudentPreview();
  }
}}
onClick={() => openStudentPreview(student)}
>
  <div className="student-avatar">
    {student.photoUrl ? (
      <img
        src={student.photoUrl}
        alt={student.full_name}
      />
    ) : (
      getInitials(student.full_name)
    )}
  </div>

  <div>
    <strong>{student.full_name}</strong>
    <p>
      {student.classes?.class_name || "Belum ada kelas"}
    </p>
    <small>
      {student.levels?.level_name || "Level belum ditentukan"}
    </small>
  </div>

  <span className="student-preview-arrow">↗</span>
</button>
                ))}
              </div>
            ) : (
              <div className="mentor-empty">
                Belum ada data santri.
              </div>
            )}
          </section>
        )}
        {selectedStudent && (
<div
  className="student-preview-overlay"
  onMouseEnter={() => {}}
>
    <section
      className="student-preview-panel"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="student-preview-close"
        onClick={closeStudentPreview}
      >
        ×
      </button>

      <div className="student-preview-header">
        <div className="student-preview-avatar">
          {selectedStudent.photoUrl ? (
            <img
              src={selectedStudent.photoUrl}
              alt={selectedStudent.full_name}
            />
          ) : (
            getInitials(selectedStudent.full_name)
          )}
        </div>

        <div>
          <span className="mentor-eyebrow">
            PROFIL AKADEMIK SANTRI
          </span>

          <h2>{selectedStudent.full_name}</h2>

          <p>
            {selectedStudent.classes?.class_name || "Belum ada kelas"}
            {" · "}
            {selectedStudent.levels?.level_name || "Level belum ditentukan"}
          </p>
        </div>
      </div>

      <div className="student-preview-status">
        <span>STATUS SANTRI</span>
        <strong>{selectedStudent.status || "Belum ditentukan"}</strong>
      </div>

      <div className="student-preview-academic">
        <span className="mentor-eyebrow">KEMAJUAN HAFALAN</span>

        {previewLoading ? (
          <p>Memuat data hafalan...</p>
        ) : previewError ? (
          <p>{previewError}</p>
        ) : (
          <>
            {(() => {
              const completed = studentMemorization.filter(
                (item) =>
                  item.progress?.trim().toLowerCase() === "selesai"
              ).length;

              const percentage = Math.min(
                100,
                Math.round((completed / 60) * 100)
              );

              return (
                <>
                  <div className="student-preview-progress">
                    <strong>{percentage}%</strong>
                    <span>{completed} dari 60 materi selesai</span>
                  </div>

                  <div className="student-preview-progress-track">
                    <div
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </>
              );
            })()}
          </>
        )}
      </div>

      <span className="mentor-eyebrow">
        AKSES AKADEMIK
      </span>

      <div className="student-preview-links">
        {[
          ["Profil", "profil.html"],
          ["Nilai Akademik", "nilai.html"],
          ["Absensi", "absen.html"],
          ["Hafalan", "hafalan.html"],
          ["Administrasi", "administrasi.html"]
        ].map(([label, page]) => (
          <button
            type="button"
            key={page}
            onClick={() => {
              window.location.href =
                `/${page}?student_id=${encodeURIComponent(selectedStudent.id)}`;
            }}
          >
            {label}
            <span>↗</span>
          </button>
        ))}
      </div>
    </section>
  </div>
)}

        {activeTab === "schedules" && (
          <>
            <section className="mentor-section">
              <div className="mentor-section-heading">
                <div>
                  <span className="mentor-eyebrow">KEGIATAN BELAJAR</span>
                  <h2>Jadwal Pembelajaran</h2>
                </div>
              </div>

              {schedules.length ? (
                <div className="mentor-schedule-list">
                  {schedules.map((item, index) => (
                    <article className="mentor-schedule" key={item.id || index}>
                      <div className="schedule-day">
                        {item.day_name || "Jadwal"}
                      </div>

                      <div className="schedule-detail">
                        <strong>
                          {item.subjects?.subject_name ||
                            item.description ||
                            item.schedule_type ||
                            "Kegiatan"}
                        </strong>

                        <small>
                          {item.schedule_time || "Waktu belum ditentukan"}
                          {item.classes?.class_name
                            ? ` · ${item.classes.class_name}`
                            : ""}
                        </small>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mentor-empty">
                  Belum ada jadwal pembelajaran.
                </div>
              )}
            </section>

            <section className="mentor-section">
              <div className="mentor-section-heading">
                <div>
                  <span className="mentor-eyebrow">TUGAS SANTRI</span>
                  <h2>Jadwal Piket</h2>
                </div>
              </div>

              {duties.length ? (
                <div className="mentor-schedule-list">
                  {duties.map((item, index) => (
                    <article className="mentor-schedule" key={item.id || index}>
                      <div className="schedule-day">
                        {item.day_name || "Piket"}
                      </div>

                      <div className="schedule-detail">
                        <strong>
                          {item.students?.full_name || "Santri"}
                        </strong>
                        <small>
                          {item.description || "Tugas piket"}
                        </small>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mentor-empty">
                  Belum ada jadwal piket.
                </div>
              )}
            </section>
          </>
        )}

        <footer className="mentor-footer">
          <strong>MADRASAH AR-RAIHAAN II</strong>
          <span>Desa Sukaraya · Karangbahagia</span>
          <small>Ruang Pembimbing</small>
        </footer>
      </div>
    </main>
  );
}

export default MentorDashboard;
