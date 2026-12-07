import { supabase } from "./supabase.js";

/**
 * AUTHENTICATION SERVICE
 * MADRASAH AR-RAIHAAN II
 */

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  return data.session;
}

export async function getCurrentUser() {
  const session = await getSession();
  return session?.user ?? null;
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });

  if (error) throw error;

  try {
    const destination = await resolveDestination(data.user);

    return {
      user: data.user,
      session: data.session,
      destination
    };
  } catch (error) {
    // Jangan meninggalkan sesi aktif jika hak akses gagal diverifikasi.
    await supabase.auth.signOut();
    throw error;
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;

  window.location.replace("/index.html");
}

/**
 * Menentukan halaman berdasarkan jenis akun.
 * Mengikuti alur autentikasi sistem sebelumnya.
 */
export async function resolveDestination(user) {
  if (!user) {
    return "/index.html";
  }

  // 1. Periksa akun pembimbing terlebih dahulu.
  const { data: isMentor, error: mentorError } =
    await supabase.rpc("is_active_mentor");

  if (mentorError) {
    throw mentorError;
  }

  if (isMentor === true) {
    return "/pembimbing.html";
  }

  // 2. Periksa jenis akun.
  const { data: profile, error: profileError } = await supabase
    .from("user_profiles")
    .select("account_type")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  if (!profile) {
    throw new Error("Profil akun belum ditemukan.");
  }

  // 3. Akun orang tua/wali.
  if (profile.account_type === "parent") {
    const { data: links, error } = await supabase
      .from("parent_student_links")
      .select("student_id")
      .eq("parent_user_id", user.id)
      .limit(1);

    if (error) throw error;

    return links?.length
      ? "/profil.html"
      : "/isiData.html";
  }

  // 4. Akun santri.
  if (profile.account_type === "student") {
    const { data: account, error } = await supabase
      .from("student_accounts")
      .select("student_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    return account?.student_id
      ? "/profil.html"
      : "/hubungkan.html";
  }

  throw new Error("Jenis akun tidak dikenali.");
}

export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}
