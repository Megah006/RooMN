import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseServer } from "../../lib/supabaseServer";

const ALLOWED_DOMAINS = [
  "umn.edu",
  "student.umn.edu",
  // Add other .edu domains as needed
];

function isValidEduEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase();
  return ALLOWED_DOMAINS.some((allowed) => domain === allowed || domain?.endsWith("." + allowed));
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { userId, email, campus } = req.body;

  if (!userId || !email) {
    return res.status(400).json({ error: "Missing userId or email" });
  }

  // Validate .edu email domain
  if (!isValidEduEmail(email)) {
    return res.status(400).json({ error: "Only .edu email addresses are allowed" });
  }

  try {
    const { error } = await supabaseServer
      .from("users")
      .insert({
        id: userId,
        email,
        campus: campus || "UMN",
      });

    if (error) throw error;

    return res.status(201).json({ success: true });
  } catch (err) {
    console.error("Error creating user profile:", err);
    return res.status(500).json({ error: "Failed to create user profile" });
  }
}
