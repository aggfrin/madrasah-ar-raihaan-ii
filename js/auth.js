import { supabase } from "./js/supabase.js";
import { resolveDestination } from "./js/auth.js";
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
  const { data, error } =
    await supabase.auth.signInWithPassword({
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
    await supabase.auth.signOut();
    throw error;
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

export async function resolveDestination(user) {
  if (!user) {
    return "/index.html";
  }

  // Pembimbing
  const { data: isMentor, error: mentorError } =
    await supabase.rpc("is_active_mentor");

  if (mentorError) throw mentorError;

  if (isMentor === true) {
    return "/dashboard";
  }

  // Jenis akun
  const { data: profile, error: profileError } =
    await supabase
      .from("user_profiles")
      .select("account_type")
      .eq("user_id", user.id)
      .maybeSingle();

  if (profileError) throw profileError;

  if (!profile) {
    throw new Error("Profil akun belum ditemukan.");
  }

  // Orang tua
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

  // Santri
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
  return supabase.auth.onAuthStateChange(callback);
}
export async function signUp({
  fullName,
  email,
  password,
  accountType
}) {
  const name = fullName.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!["parent", "student"].includes(accountType)) {
    throw new Error("Jenis akun tidak valid.");
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      emailRedirectTo: "https://arraihaan.pages.dev",
      data: {
        full_name: name,
        account_type: accountType
      }
    }
  });

  if (error) throw error;

  return data;
}
