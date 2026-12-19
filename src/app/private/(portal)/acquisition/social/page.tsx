import React from "react";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
  AcquisitionSocialPostRecord,
} from "@/lib/db/supabase";
import SocialCampaignView from "@/components/private/acquisition/SocialCampaignView";

export const dynamic = "force-dynamic";

export default async function SocialCampaignPage() {
  let posts: AcquisitionSocialPostRecord[] = [];
  let dbError: string | null = null;

  if (!isSupabaseConfigured()) {
    dbError = "Supabase server credentials are not configured.";
  } else {
    try {
      const supabase = getSupabaseServerClient();
      const { data, error } = await supabase
        .from("acquisition_social_posts")
        .select("*")
        .order("day_number", { ascending: true });

      if (error) {
        dbError = error.message;
      } else {
        posts = data || [];
      }
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Failed to load social campaign";
    }
  }

  return <SocialCampaignView initialPosts={posts} dbError={dbError} />;
}
