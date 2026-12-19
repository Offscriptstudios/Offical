import { z } from "zod";

export const acquisitionStageEnum = z.enum([
  "new",
  "audited",
  "contacted",
  "replied",
  "qualified",
  "discovery_call",
  "proposal_sent",
  "won",
  "lost",
  "opted_out",
]);

export const acquisitionMarketEnum = z.enum(["india", "international"]);

export const outreachChannelEnum = z.enum([
  "email",
  "linkedin_connect",
  "linkedin_followup",
  "instagram",
  "whatsapp",
]);

export const outreachStatusEnum = z.enum([
  "draft",
  "approved",
  "sent",
  "cancelled",
]);

export const socialPlatformEnum = z.enum([
  "instagram",
  "linkedin",
  "facebook",
  "youtube_shorts",
  "x",
]);

export const socialPostStatusEnum = z.enum([
  "planned",
  "drafted",
  "scheduled",
  "published",
]);

export const prospectCreateSchema = z.object({
  business_name: z.string().trim().min(2).max(255),
  website: z
    .string()
    .trim()
    .max(500)
    .nullish()
    .transform((v) => v || null),
  country: z.string().trim().min(2).max(100),
  city: z
    .string()
    .trim()
    .max(100)
    .nullish()
    .transform((v) => v || null),
  market: acquisitionMarketEnum.optional(),
  industry: z.string().trim().min(2).max(120),
  business_size: z
    .string()
    .trim()
    .max(80)
    .nullish()
    .transform((v) => v || null),
  contact_person: z
    .string()
    .trim()
    .max(255)
    .nullish()
    .transform((v) => v || null),
  email: z
    .string()
    .trim()
    .email()
    .max(255)
    .nullish()
    .or(z.literal(""))
    .transform((v) => (v ? v.toLowerCase() : null)),
  phone: z
    .string()
    .trim()
    .max(60)
    .nullish()
    .transform((v) => v || null),
  linkedin_url: z
    .string()
    .trim()
    .max(500)
    .nullish()
    .transform((v) => v || null),
  instagram_url: z
    .string()
    .trim()
    .max(500)
    .nullish()
    .transform((v) => v || null),
  contact_source: z.string().trim().min(2).max(150),
  website_condition: z.string().trim().max(120).default("unknown"),
  identified_opportunity: z.string().trim().min(3).max(2000),
  suggested_service: z.string().trim().min(2).max(150),
  estimated_fit: z.enum(["low", "medium", "high"]).default("medium"),
  is_agency_partner: z.boolean().default(false),
  notes: z
    .string()
    .trim()
    .max(5000)
    .nullish()
    .transform((v) => v || null),
  deal_value: z.number().nonnegative().nullish(),
  deal_currency: z.string().trim().max(10).optional(),
});

export const prospectUpdateSchema = z.object({
  business_name: z.string().trim().min(2).max(255).optional(),
  website: z.string().trim().max(500).nullish(),
  country: z.string().trim().min(2).max(100).optional(),
  city: z.string().trim().max(100).nullish(),
  industry: z.string().trim().min(2).max(120).optional(),
  contact_person: z.string().trim().max(255).nullish(),
  email: z
    .string()
    .trim()
    .email()
    .max(255)
    .nullish()
    .or(z.literal(""))
    .transform((v) => (v === "" ? null : v?.toLowerCase())),
  phone: z.string().trim().max(60).nullish(),
  website_condition: z.string().trim().max(120).optional(),
  identified_opportunity: z.string().trim().min(3).max(2000).optional(),
  suggested_service: z.string().trim().min(2).max(150).optional(),
  estimated_fit: z.enum(["low", "medium", "high"]).optional(),
  stage: acquisitionStageEnum.optional(),
  is_agency_partner: z.boolean().optional(),
  opted_out: z.boolean().optional(),
  cadence_step: z.union([z.literal(0), z.literal(3), z.literal(7), z.literal(14)]).optional(),
  next_follow_up_at: z.string().datetime().nullish(),
  notes: z.string().trim().max(5000).nullish(),
  deal_value: z.number().nonnegative().nullish(),
  deal_currency: z.string().trim().max(10).optional(),
  promote_to_client: z.boolean().optional(),
});

export const outreachGenerateSchema = z.object({
  prospect_id: z.string().uuid(),
  channel: outreachChannelEnum,
  template_type: z.string().trim().min(2).max(100),
  cadence_day: z.union([z.literal(0), z.literal(3), z.literal(7), z.literal(14)]).default(0),
  custom_subject: z.string().trim().max(300).optional(),
  custom_body: z.string().trim().min(10).max(5000).optional(),
});

export const outreachActionSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(["approve", "mark_sent", "send_email", "mark_replied", "cancel", "edit"]),
  subject: z.string().trim().max(300).optional(),
  body: z.string().trim().min(10).max(5000).optional(),
});

export const socialPostCreateSchema = z.object({
  day_number: z.number().int().min(1).max(90),
  scheduled_date: z.string().nullish(),
  platform: socialPlatformEnum,
  category: z.string().trim().min(2).max(100),
  topic: z.string().trim().min(2).max(255),
  hook: z.string().trim().min(2).max(1000),
  caption: z.string().trim().min(5).max(5000),
  creative_direction: z.string().trim().min(2).max(2000),
  cta: z.string().trim().min(2).max(500),
  hashtags: z.string().trim().max(500),
  status: socialPostStatusEnum.default("planned"),
});

export const socialPostUpdateSchema = z.object({
  id: z.string().uuid(),
  status: socialPostStatusEnum.optional(),
  hook: z.string().trim().min(2).max(1000).optional(),
  caption: z.string().trim().min(5).max(5000).optional(),
  cta: z.string().trim().min(2).max(500).optional(),
  scheduled_date: z.string().nullish(),
});
