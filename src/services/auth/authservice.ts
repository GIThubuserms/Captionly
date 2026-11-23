import { supabase } from "../../utils/supabase";

export async function login(
  email: string,
  password: string
) {
  return await supabase.auth.signInWithPassword({
    email,
    password,
  });
}

export async function signup(
  email: string,
  password: string
) {
  return await supabase.auth.signUp({
    email,
    password,
  });
}

export async function logout() {
  return await supabase.auth.signOut();
}

export async function getProfile(userId: string) {
  return await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .single();
}

export async function createProfile(
  userId: string,
  name: string,
  email: string
) {
  return await supabase
    .from("profiles")
    .insert({
      user_id: userId,
      name,
      email,
    });
}

export async function updateProfile(
  userId: string,
  name: string
) {
  return await supabase
    .from("profiles")
    .update({ name })
    .eq("user_id", userId);
}