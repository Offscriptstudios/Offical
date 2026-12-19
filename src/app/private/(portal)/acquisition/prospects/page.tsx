import React from "react";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
  AcquisitionOutreachRecord,
  AcquisitionProspectRecord,
} from "@/lib/db/supabase";
import ProspectsEngineView from "@/components/private/acquisition/ProspectsEngineView";

export const dynamic = "force-dynamic";

export default async function ProspectsPage() {
  let prospects: AcquisitionProspectRecord[] = [];
  let outreach: AcquisitionOutreachRecord[] = [];
  let dbError: string | null = null;

  if (!isSupabaseConfigured()) {
    dbError = "Supabase server credentials are not configured.";
  } else {
    try {
      const supabase = getSupabaseServerClient();
      const [pRes, oRes] = await Promise.all([
        supabase
          .from("acquisition_prospects")
          .select("*")
          .order("priority_score", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("acquisition_outreach")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      if (pRes.error) {
        dbError = pRes.error.message;
      } else {
        prospects = pRes.data || [];
        outreach = oRes.data || [];
      }
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Failed to load prospects";
    }
  }

  return (
    <ProspectsEngineView
      initialProspects={prospects}
      initialOutreach={outreach}
      dbError={dbError}
    />
  );
}
