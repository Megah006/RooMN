import { supabase } from "./supabase";

export async function getSavedListings(): Promise<string[]> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return [];

    const response = await fetch("/api/saved", {
      headers: {
        "Authorization": `Bearer ${session.access_token}`,
      },
    });

    if (!response.ok) return [];
    return await response.json();
  } catch (err) {
    console.error("Error fetching saved listings:", err);
    return [];
  }
}

export async function toggleSaveListing(listingId: string, isSaved: boolean) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      throw new Error("Not authenticated");
    }

    const response = await fetch("/api/saved", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        listingId,
        action: isSaved ? "unsave" : "save",
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to toggle save");
    }

    return await response.json();
  } catch (err) {
    console.error("Error toggling save:", err);
    throw err;
  }
}
