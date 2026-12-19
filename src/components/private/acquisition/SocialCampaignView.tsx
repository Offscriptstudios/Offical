"use client";

import React, { useMemo, useState } from "react";
import {
  Megaphone,
  Copy,
  Sparkles,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import {
  AcquisitionSocialPostRecord,
  SocialPlatform,
  SocialPostStatus,
} from "@/lib/db/supabase";

const PLATFORMS: { id: "all" | SocialPlatform; label: string }[] = [
  { id: "all", label: "All Platforms" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "instagram", label: "Instagram" },
  { id: "youtube_shorts", label: "YouTube Shorts" },
  { id: "x", label: "X" },
  { id: "facebook", label: "Facebook" },
];

export default function SocialCampaignView({
  initialPosts,
  dbError,
}: {
  initialPosts: AcquisitionSocialPostRecord[];
  dbError?: string | null;
}) {
  const [posts, setPosts] = useState<AcquisitionSocialPostRecord[]>(initialPosts);
  const [platform, setPlatform] = useState<"all" | SocialPlatform>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | SocialPostStatus>("all");
  const [seeding, setSeeding] = useState(false);
  const [err, setErr] = useState<string | null>(dbError || null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (platform !== "all" && p.platform !== platform) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      return true;
    });
  }, [posts, platform, statusFilter]);

  const handleSeedCampaign = async () => {
    setSeeding(true);
    setErr(null);
    try {
      const res = await fetch("/api/private/acquisition/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seed_30_day: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to generate 30-day campaign");
        return;
      }
      setPosts(data.posts || []);
    } catch {
      setErr("Network error generating 30-day campaign");
    } finally {
      setSeeding(false);
    }
  };

  const handleStatusChange = async (id: string, status: SocialPostStatus) => {
    const res = await fetch("/api/private/acquisition/social", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (res.ok && data.post) {
      setPosts((prev) => prev.map((p) => (p.id === id ? data.post : p)));
    }
  };

  const copyPost = (p: AcquisitionSocialPostRecord) => {
    const text = `${p.hook}\n\n${p.caption}\n\n${p.cta}\n\n${p.hashtags}`;
    navigator.clipboard.writeText(text);
    setCopiedId(p.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const publishedCount = posts.filter((p) => p.status === "published").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ivory/10 pb-5">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-acid">
            Organic Growth · Target: 8–12 Posts / Week
          </div>
          <h1 className="text-2xl font-semibold text-ivory mt-1">
            30-Day Social Media Client Acquisition Campaign
          </h1>
          <p className="text-xs font-mono text-ivory/50 mt-1">
            {posts.length} posts planned · {publishedCount} published · Zero fabricated testimonials or stats
          </p>
        </div>

        {posts.length === 0 && (
          <button
            onClick={handleSeedCampaign}
            disabled={seeding}
            className="px-4 py-2 bg-acid text-obsidian text-xs font-mono font-semibold rounded-sm hover:bg-acid/90 disabled:opacity-50 flex items-center gap-1.5 self-start"
          >
            {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Generate 30-Day Campaign</span>
          </button>
        )}
      </div>

      {err && (
        <div className="p-4 border border-amber-500/30 bg-amber-500/10 rounded-sm text-xs font-mono text-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{err}</span>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-[#141414] p-3 border border-ivory/10 rounded-sm">
        <div className="flex flex-wrap gap-1.5">
          {PLATFORMS.map((pl) => (
            <button
              key={pl.id}
              onClick={() => setPlatform(pl.id)}
              className={`px-3 py-1.5 text-xs font-mono rounded-sm transition-colors ${
                platform === pl.id
                  ? "bg-acid text-obsidian font-semibold"
                  : "bg-obsidian text-ivory/70 border border-ivory/10 hover:text-ivory"
              }`}
            >
              {pl.label}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | SocialPostStatus)}
          className="ml-auto px-2.5 py-1.5 bg-obsidian border border-ivory/15 rounded-sm text-xs font-mono text-ivory"
        >
          <option value="all">All Statuses</option>
          <option value="planned">Planned</option>
          <option value="drafted">Drafted</option>
          <option value="scheduled">Scheduled</option>
          <option value="published">Published</option>
        </select>
      </div>

      {/* Posts Grid */}
      {filtered.length === 0 ? (
        <div className="p-10 text-center border border-dashed border-ivory/15 rounded-sm space-y-3">
          <Megaphone className="w-7 h-7 text-acid mx-auto" />
          <p className="text-xs font-mono text-ivory/60">
            No social campaign posts found. Click &ldquo;Generate 30-Day Campaign&rdquo; to populate all 30 days across LinkedIn, Instagram, YouTube Shorts, X, and Facebook.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((post) => (
            <div
              key={post.id}
              className="p-4 bg-[#141414] border border-ivory/10 rounded-sm flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 bg-acid/15 text-acid rounded font-semibold">
                      Day {post.day_number}
                    </span>
                    <span className="uppercase text-ivory/80">{post.platform.replace("_", " ")}</span>
                    <span className="text-ivory/40">· {post.category}</span>
                  </div>
                  {post.scheduled_date && (
                    <span className="text-ivory/40">{post.scheduled_date}</span>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-ivory">{post.topic}</h3>

                <div className="p-2.5 bg-obsidian border border-ivory/10 rounded-sm text-xs font-mono text-acid/90">
                  Hook: {post.hook}
                </div>

                <p className="text-xs font-mono text-ivory/75 whitespace-pre-wrap leading-relaxed">
                  {post.caption}
                </p>

                <div className="text-[11px] font-mono text-ivory/50 space-y-1 pt-1 border-t border-ivory/5">
                  <div>
                    <span className="text-ivory/70">Creative:</span> {post.creative_direction}
                  </div>
                  <div>
                    <span className="text-ivory/70">CTA:</span> {post.cta}
                  </div>
                  <div className="text-ivory/40">{post.hashtags}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-ivory/10">
                <select
                  value={post.status}
                  onChange={(e) => handleStatusChange(post.id, e.target.value as SocialPostStatus)}
                  className="px-2 py-1 bg-obsidian border border-ivory/15 rounded-sm text-[11px] font-mono text-ivory"
                >
                  <option value="planned">Planned</option>
                  <option value="drafted">Drafted</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="published">Published</option>
                </select>

                <button
                  onClick={() => copyPost(post)}
                  className="px-2.5 py-1 border border-ivory/15 hover:border-acid text-[11px] font-mono text-ivory/80 rounded-sm flex items-center gap-1"
                >
                  {copiedId === post.id ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy Post</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
