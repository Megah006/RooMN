import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { supabaseServer } from "../../lib/supabaseServer";

const UpdateProfileSchema = z.object({
  full_name: z.string().max(100).optional(),
  bio: z.string().max(500).optional(),
  campus: z.string().min(2).optional(),
  profile_image_url: z.string().url().optional(),
});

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
  // Get authenticated user
  const user = await getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized - please sign in" });
  }

  // GET = read user profile
  if (req.method === "GET") {
    const { data, error } = await supabaseServer
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({ error: "Profile not found" });
    }

    return res.status(200).json(data);
  }

  // PUT = update user profile
  if (req.method === "PUT") {
    const parsed = UpdateProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid body",
        details: parsed.error.flatten(),
      });
    }

    const updates: any = {};
    if (parsed.data.full_name !== undefined) updates.full_name = parsed.data.full_name;
    if (parsed.data.bio !== undefined) updates.bio = parsed.data.bio;
    if (parsed.data.campus !== undefined) updates.campus = parsed.data.campus;
    if (parsed.data.profile_image_url !== undefined) updates.profile_image_url = parsed.data.profile_image_url;
    
    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabaseServer
      .from("users")
      .update(updates)
      .eq("id", user.id)
      .select("*")
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json(data);
  }

  res.setHeader("Allow", ["GET", "PUT"]);
  return res.status(405).json({ error: "Method not allowed" });
}
