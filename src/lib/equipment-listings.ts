import { supabaseUrl } from "@/lib/supabase/env";

export const EQUIPMENT_WAIVER_TEXT =
  "I have read this waiver. I understand and agree that Spector Studios is not liable for any damage, loss, or theft of equipment listed or rented through this website. I list this equipment at my own risk. I am responsible for my own insurance, agreements, and any dispute with a renter.";

export const EQUIPMENT_CATEGORIES = [
  "Camera",
  "Lighting",
  "Sound",
  "Grip",
  "Electric",
  "Other",
] as const;

export type MemberEquipmentStatus = "pending" | "approved" | "rejected";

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
  status: MemberEquipmentStatus;
  waiver_name?: string;
  waiver_signed_at?: string;
  created_at: string;
}

export function equipmentPhotoUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${supabaseUrl().replace(/\/$/, "")}/storage/v1/object/public/equipment-photos/${path}`;
}
