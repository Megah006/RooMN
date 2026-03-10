import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseServer } from "../../lib/supabaseServer";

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
  const user = await getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // GET = fetch user's saved listings
  if (req.method === "GET") {
    try {
      const { data: savedListings, error } = await supabaseServer
        .from("saved_listings")
        .select("listing_id")
        .eq("user_id", user.id);

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      return res.status(200).json(savedListings.map((s) => s.listing_id));
    } catch (err) {
      return res.status(500).json({ error: "Failed to fetch saved listings" });
    }
  }

  // POST = save or unsave a listing
  if (req.method === "POST") {
    const { listingId, action } = req.body;

    if (!listingId || !action) {
      return res.status(400).json({ error: "Missing listingId or action" });
    }

    try {
      if (action === "save") {
        const { error } = await supabaseServer
          .from("saved_listings")
          .insert({
            user_id: user.id,
            listing_id: listingId,
          });

        if (error) {
          // Duplicate save is OK, ignore constraint violation
          if (!error.message.includes("duplicate")) {
            return res.status(500).json({ error: error.message });
          }
        }

        return res.status(200).json({ success: true, action: "saved" });
      } else if (action === "unsave") {
        const { error } = await supabaseServer
          .from("saved_listings")
          .delete()
          .eq("user_id", user.id)
          .eq("listing_id", listingId);

        if (error) {
          return res.status(500).json({ error: error.message });
        }

        return res.status(200).json({ success: true, action: "unsaved" });
      } else {
        return res.status(400).json({ error: "Invalid action" });
      }
    } catch (err) {
      console.error("Error managing saved listing:", err);
      return res.status(500).json({ error: "Failed to save/unsave listing" });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ error: "Method not allowed" });
}
