export type MemberRole =
  | "director"
  | "producer"
  | "first_ad"
  | "editor"
  | "cinematographer"
  | "actor"
  | "production_designer"
  | "sound"
  | "writer"
  | "hair_makeup"
  | "other";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: MemberRole | null;
  bio: string | null;
  demo_reel_url: string | null;
  social_url?: string | null;
  availability?: string | null;
  total_verified_hours: number;
  points: number;
  avatar_url: string | null;
  headshot_path?: string | null;
  company_logo_path?: string | null;
  location: string | null;
  phone: string | null;
  is_partner: boolean;
  is_donor: boolean;
  is_sponsor?: boolean;
  is_admin?: boolean;
  membership_tier?: "free" | "creator" | "industry";
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  age_band?: string | null;
  ethnicity_backgrounds?: string[] | null;
  ethnicity_other?: string | null;
  gender_identity?: string | null;
  gender_other?: string | null;
  newcomer_status?: string | null;
  business_owner_status?: string | null;
  show_age_band?: boolean;
  show_ethnicity?: boolean;
  show_gender?: boolean;
  show_newcomer?: boolean;
  show_business_owner?: boolean;
  identifies_as_disabled?: string | null;
  disability_kinds?: string[] | null;
  disability_other?: string | null;
  show_disability?: boolean;
  accessibility_needs?: string[] | null;
  accessibility_other?: string | null;
  show_accessibility_needs?: boolean;
  accepted_legal_at?: string | null;
  is_approved: boolean;
  account_status?: "pending" | "approved" | "rejected" | "suspended" | null;
  account_status_reason?: string | null;
  show_in_directory?: boolean;
  show_name?: boolean;
  show_role?: boolean;
  show_email?: boolean;
  show_phone?: boolean;
  show_location?: boolean;
  show_portfolio?: boolean;
  show_social?: boolean;
  show_bio?: boolean;
  show_availability?: boolean;
  show_photos?: boolean;
  show_points?: boolean;
  show_hours?: boolean;
  show_workshops?: boolean;
  show_partner?: boolean;
  show_donor?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Certification {
  id: string;
  profile_id: string;
  module_name: string;
  certificate_url: string | null;
  completed_at: string;
  verified: boolean;
}

export interface MemberEquipmentListing {
  id: string;
  profile_id: string;
  title: string;
  category: string;
  description: string;
  daily_price: number;
  city: string;
  contact_method: string;
  photo_path: string | null;
  status: "pending" | "approved" | "rejected";
  waiver_text: string;
  waiver_name: string;
  waiver_signed_at: string;
  created_at: string;
}

export interface EquipmentRental {
  id: string;
  name: string;
  category: string | null;
  city: string | null;
  website_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VendorListing {
  id: string;
  name: string;
  service_type: string | null;
  city: string | null;
  website_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductionCompany {
  id: string;
  name: string;
  focus_area: string | null;
  city: string | null;
  website_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  is_hiring: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CommunityPost {
  id: string;
  author_id: string | null;
  author_email: string | null;
  body: string;
  status: "published" | "held";
  hold_reason: string | null;
  created_at: string;
}

export interface WorkshopAttendance {
  id: string;
  profile_id: string;
  workshop_name: string;
  workshop_day: string;
  status: "pending" | "approved" | "rejected";
  certificate_path: string | null;
  source: "claim" | "check_in";
  points_awarded: boolean;
  created_at: string;
}

export interface WorkshopEventRow {
  id: string;
  title: string;
  date: string;
  end_date: string | null;
  location: string | null;
  href: string | null;
  created_at: string;
}

export interface FundingOpportunityRow {
  id: string;
  slug: string;
  title: string;
  funder: string;
  opportunity_type: "grant" | "fund" | "tax_credit" | "lab" | "residency";
  region: string;
  career_stage: string;
  amount_min: number | null;
  amount_max: number | null;
  amount_label: string;
  opens_on: string | null;
  closes_on: string | null;
  description: string;
  eligibility: string;
  apply_url: string;
  source_url: string;
  logo_url: string | null;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlatformSettings {
  id: number;
  send_contracts_automatically: boolean;
  track_payments: boolean;
  manage_workshops: boolean;
  open_highest_tier?: boolean;
  partner_signup_code?: string | null;
  donor_signup_code?: string | null;
  updated_at: string;
}
