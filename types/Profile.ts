export interface Profile {
  id: string;
  email: string;
  campus: string;
  full_name?: string;
  bio?: string;
  profile_image_url?: string;
  verified_at?: string;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileInput {
  full_name?: string;
  bio?: string;
  campus?: string;
  profile_image_url?: string;
}