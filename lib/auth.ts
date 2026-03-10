import { supabase } from "./supabase";

const ALLOWED_DOMAINS = [
  "umn.edu",
  "student.umn.edu",
  // Add other .edu domains as needed
];

export function isValidEduEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase();
  return ALLOWED_DOMAINS.some((allowed) => domain === allowed || domain?.endsWith("." + allowed));
}

export async function createUserProfile(userId: string, email: string, campus: string = "UMN") {
  try {
    const response = await fetch("/api/user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, email, campus }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("API error creating user profile:", error);
      throw new Error(error.error || "Failed to create user profile");
    }

    return await response.json();
  } catch (err) {
    console.error("Error creating user profile:", err);
    throw err; // Let the signup handler deal with the error
  }
}

export async function signUp(email: string, password: string) {
  if (!isValidEduEmail(email)) {
    throw new Error("Please use a valid .edu email address");
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;

  // Create user profile in users table
  if (data.user) {
    await createUserProfile(data.user.id, email);
  }

  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}
