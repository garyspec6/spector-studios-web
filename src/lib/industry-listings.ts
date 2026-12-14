export type IndustryListingKind = "vendor" | "company";
export type IndustryListingStatus = "pending" | "approved" | "rejected";

export interface IndustryListing {
  id: string;
  profile_id: string;
  kind: IndustryListingKind;
  name: string;
  detail: string | null;
  city: string | null;
  website_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  is_hiring: boolean;
  status: IndustryListingStatus;
  created_at: string;
}
