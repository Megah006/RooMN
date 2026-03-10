import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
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

// Define what a "new listing" must look like (what the frontend sends)
const CreateListingSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),

  campus: z.string().min(2),
  location: z.string().optional(),
  startDate: z.string().min(8),          // e.g. "2026-03-01"
  endDate: z.string().min(8).optional(), // optional

  roomType: z.string().min(2),
  rent: z.number().int().nonnegative(),

  contact: z.string().min(3),

  utilitiesIncluded: z.boolean().optional(),
  furnished: z.boolean().optional(),
  pets: z.boolean().optional(),
  images: z.array(z.string().url()).max(10).optional(),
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

// Ensure user profile exists (fallback if signup failed)
async function ensureUserProfile(userId: string, email: string) {
  try {
    const { data: existingUser, error: checkError } = await supabaseServer
      .from("users")
      .select("id")
      .eq("id", userId)
      .single();

    if (checkError || !existingUser) {
      // User profile doesn't exist, create it
      const { error: insertError } = await supabaseServer
        .from("users")
        .insert({
          id: userId,
          email,
          campus: "UMN",
        });

      if (insertError) {
        console.error("Error creating user profile:", insertError);
      }
    }
  } catch (err) {
    console.error("Error ensuring user profile:", err);
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // GET = read listings from Supabase
  if (req.method === "GET") {
    const { data, error } = await supabaseServer
      .from("listings")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    // Transform DB snake_case back to camelCase
    const transformed = data.map((listing: any) => ({
      ...listing,
      images: Array.isArray(listing.images) ? listing.images : [],
    }));

    return res.status(200).json(transformed);
  }

  // POST = create a new listing in Supabase
  if (req.method === "POST") {
    // Get authenticated user
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized - please sign in" });
    }

    // Validate .edu email domain
    if (!user.email || !isValidEduEmail(user.email)) {
      return res.status(403).json({ error: "Only verified .edu email addresses can post listings" });
    }

    // Check if email is verified
    if (!user.email_confirmed_at) {
      return res.status(403).json({ error: "Please verify your email before posting listings" });
    }

    // Ensure user profile exists (fallback if signup creation failed)
    await ensureUserProfile(user.id, user.email);

    const parsed = CreateListingSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid body",
        details: parsed.error.flatten(),
      });
    }

    // Map frontend camelCase -> DB snake_case
    const payload = {
      user_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description,

      campus: parsed.data.campus,
      location: parsed.data.location ?? null,
      start_date: parsed.data.startDate,
      end_date: parsed.data.endDate ?? null,

      room_type: parsed.data.roomType,
      rent: parsed.data.rent,

      contact: parsed.data.contact,

      utilities_included: parsed.data.utilitiesIncluded ?? false,
      furnished: parsed.data.furnished ?? false,
      pets: parsed.data.pets ?? false,
      images: parsed.data.images ?? [],
      status: "active",
    };

    const { data, error } = await supabaseServer
      .from("listings")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    // Transform response to ensure images is an array
    const response = {
      ...data,
      images: Array.isArray(data.images) ? data.images : [],
    };

    return res.status(201).json(response);
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ error: "Method not allowed" });
}
