"use client";

import { useEffect, useState } from "react";
import { Building2, Camera, Truck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import AccessibilityPackages from "@/components/equipment/AccessibilityPackages";
import MemberEquipment from "@/components/equipment/MemberEquipment";
import IndustryListingsForm from "@/components/industry/IndustryListingsForm";
import type { EquipmentRental, ProductionCompany, VendorListing } from "@/types/database";

const SPECTOR_STUDIOS_COMPANY: ProductionCompany = {
  id: "spector-studios",
  name: "Spector Studios",
  focus_area: "Film training, production, and career development",
  city: null,
  website_url: "https://www.linkedin.com/company/spectorstudiosproductions/",
  contact_email: null,
  contact_phone: null,
  is_hiring: false,
  is_active: true,
  created_at: "",
  updated_at: "",
};

function mergeCompanies(rows: ProductionCompany[]): ProductionCompany[] {
  const alreadyListed = rows.some((row) =>
    row.name.toLowerCase().includes("spector")
  );
  return alreadyListed ? rows : [SPECTOR_STUDIOS_COMPANY, ...rows];
}

function ContactInfo({
  websiteUrl,
  email,
  phone,
}: {
  websiteUrl: string | null;
  email: string | null;
  phone: string | null;
}) {
  const isLinkedIn = !!websiteUrl && websiteUrl.includes("linkedin.com");
  return (
    <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
      {websiteUrl && (
        <a
          href={websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-600 hover:text-gold-700"
        >
          {isLinkedIn ? "LinkedIn" : "Website"}
        </a>
      )}
      {email && <span>{email}</span>}
      {phone && <span>{phone}</span>}
    </div>
  );
}

export default function EquipmentVendorsPage() {
  const [rentals, setRentals] = useState<EquipmentRental[]>([]);
  const [vendors, setVendors] = useState<VendorListing[]>([]);
  const [companies, setCompanies] = useState<ProductionCompany[]>([SPECTOR_STUDIOS_COMPANY]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadListings() {
      try {
        const supabase = createClient();

        const [rentalsRes, vendorsRes, companiesRes] = await Promise.all([
          supabase.from("equipment_rentals").select("*").eq("is_active", true).order("name"),
          supabase.from("vendor_listings").select("*").eq("is_active", true).order("name"),
          supabase.from("production_companies").select("*").eq("is_active", true).order("name"),
        ]);

        if (rentalsRes.error || vendorsRes.error || companiesRes.error) {
          throw new Error(
            rentalsRes.error?.message || vendorsRes.error?.message || companiesRes.error?.message
          );
        }

        setRentals((rentalsRes.data || []) as EquipmentRental[]);
        setVendors((vendorsRes.data || []) as VendorListing[]);
        setCompanies(mergeCompanies((companiesRes.data || []) as ProductionCompany[]));
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Could not load listings");
        setCompanies((prev) => mergeCompanies(prev));
      } finally {
        setLoading(false);
      }
    }

    loadListings();
  }, []);

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Equipment & Vendors</h1>
        <p className="text-slate-600 mb-8">
          List gear you own, browse member rentals, and find vendors and production partners.
          Accessibility kits are coming soon.
        </p>

        <MemberEquipment />

        <IndustryListingsForm />

        <AccessibilityPackages />

        {error && (
          <div className="rounded-lg border border-gold-200 bg-gold-50 p-4 text-gold-800 mb-8">
            <p className="font-medium">Setup required</p>
            <p className="text-sm mt-1">{error}</p>
            <p className="text-sm mt-2">
              Run <code className="bg-gold-100 px-1 rounded">supabase/equipment-vendors-setup.sql</code> in
              the Supabase SQL Editor, then refresh this page.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Camera className="w-5 h-5 text-gold-600" />
              <h2 className="text-xl font-semibold text-slate-800">Equipment Rentals</h2>
            </div>
            {loading ? (
              <p className="text-slate-500 text-sm">Loading rentals...</p>
            ) : rentals.length === 0 ? (
              <p className="text-slate-500 text-sm">No equipment rentals added yet.</p>
            ) : (
              <ul className="space-y-3 text-slate-700 text-sm">
                {rentals.map((item) => (
                  <li key={item.id} className="border-b border-slate-100 pb-2 last:border-0">
                    <p className="font-medium text-slate-800">{item.name}</p>
                    <p className="text-slate-500">{item.category || "General equipment"}</p>
                    {item.city && <p className="text-slate-500">{item.city}</p>}
                    <ContactInfo
                      websiteUrl={item.website_url}
                      email={item.contact_email}
                      phone={item.contact_phone}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Truck className="w-5 h-5 text-gold-600" />
              <h2 className="text-xl font-semibold text-slate-800">Vendor Listings</h2>
            </div>
            {loading ? (
              <p className="text-slate-500 text-sm">Loading vendors...</p>
            ) : vendors.length === 0 ? (
              <p className="text-slate-500 text-sm">No vendors added yet.</p>
            ) : (
              <ul className="space-y-3 text-slate-700 text-sm">
                {vendors.map((item) => (
                  <li key={item.id} className="border-b border-slate-100 pb-2 last:border-0">
                    <p className="font-medium text-slate-800">{item.name}</p>
                    <p className="text-slate-500">{item.service_type || "Production services"}</p>
                    {item.city && <p className="text-slate-500">{item.city}</p>}
                    <ContactInfo
                      websiteUrl={item.website_url}
                      email={item.contact_email}
                      phone={item.contact_phone}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-5 h-5 text-gold-600" />
              <h2 className="text-xl font-semibold text-slate-800">Production Companies</h2>
            </div>
            {companies.length === 0 && loading ? (
              <p className="text-slate-500 text-sm">Loading companies...</p>
            ) : companies.length === 0 ? (
              <p className="text-slate-500 text-sm">No production companies added yet.</p>
            ) : (
              <ul className="space-y-3 text-slate-700 text-sm">
                {companies.map((item) => (
                  <li key={item.id} className="border-b border-slate-100 pb-2 last:border-0">
                    <p className="font-medium text-slate-800">
                      {item.name}
                      {item.is_hiring ? (
                        <span className="ml-2 inline-block rounded-full bg-gold-100 text-gold-800 text-xs px-2 py-0.5">
                          Hiring
                        </span>
                      ) : null}
                    </p>
                    <p className="text-slate-500">{item.focus_area || "General production"}</p>
                    {item.city && <p className="text-slate-500">{item.city}</p>}
                    <ContactInfo
                      websiteUrl={item.website_url}
                      email={item.contact_email}
                      phone={item.contact_phone}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
