import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseServer } from "../../../lib/supabaseServer";

async function getAuthUser(req: NextApiRequest) {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return null;
  }

  try {
    const { data, error } = await supabaseServer.auth.getUser(token);
    if (error || !data.user) {
      return null;
    }
    return data.user;
  } catch (err) {
    return null;
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (typeof id !== "string") {
    return res.status(400).json({ error: "Invalid listing ID" });
  }

  // Only DELETE is supported for now
  if (req.method === "DELETE") {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      // First check if the listing belongs to this user
      const { data: listing, error: fetchError } = await supabaseServer
        .from("listings")
        .select("user_id")
        .eq("id", id)
        .single();

      if (fetchError || !listing) {
        return res.status(404).json({ error: "Listing not found" });
      }

      if (listing.user_id !== user.id) {
        return res.status(403).json({ error: "You can only delete your own listings" });
      }

      // Delete the listing
      const { error: deleteError } = await supabaseServer
        .from("listings")
        .delete()
        .eq("id", id);

      if (deleteError) {
        throw deleteError;
      }

      return res.status(200).json({ success: true });
    } catch (err) {
      console.error("Error deleting listing:", err);
      return res.status(500).json({ error: "Failed to delete listing" });
    }
  }

  res.setHeader("Allow", ["DELETE"]);
  return res.status(405).json({ error: "Method not allowed" });
}
