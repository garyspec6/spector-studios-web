export interface JobPost {
  id: string;
  profile_id: string;
  title: string;
  company_name: string;
  description: string;
  city: string | null;
  contact_method: string;
  status: "published" | "closed";
  created_at: string;
}
