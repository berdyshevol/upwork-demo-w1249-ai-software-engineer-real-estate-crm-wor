// Lead qualification: AI prompt, schema validation and the deterministic rules fallback.
// Pure — used by the browser (BYOK path) and by the server route (shared path).
import { z } from 'zod';
import { CATEGORIES, READINESS, type Category, type Qualification, type Readiness } from './domain';

export interface LeadInput {
  name: string;
  source: string;
  message: string;
}

export const LeadInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
  source: z.string().trim().min(1).max(30),
  message: z.string().trim().max(600),
});

const lower = (v: unknown) => (typeof v === 'string' ? v.trim().toLowerCase() : v);

/** What the model must return. Anything else is rejected and the rules scorer is used. */
export const QualificationSchema = z.object({
  score: z.number().min(0).max(100).transform((n) => Math.round(n)),
  category: z.preprocess(lower, z.enum(CATEGORIES)),
  readiness: z.preprocess(lower, z.enum(READINESS)),
  reason: z.string().trim().min(3).max(240),
});

export function buildQualifyPrompt(lead: LeadInput): string {
  return [
    'You qualify inbound real-estate leads for Bayou Realty, a New Orleans brokerage.',
    'Reply with ONLY a JSON object, no prose, no code fence:',
    '{"score": integer 0-100, "category": "buyer"|"seller"|"renter"|"investor", "readiness": "hot"|"warm"|"cold", "reason": "one sentence, max 25 words"}',
    'Score higher for: financing ready (pre-approved, cash), a firm timeline, specific requirements, strong motivation (relocation, job). Lower for browsing or no urgency.',
    'readiness: hot >= 75, warm 50-74, cold < 50.',
    `Lead name: ${lead.name}`,
    `Source: ${lead.source}`,
    `Message: ${lead.message.slice(0, 600)}`,
  ].join('\n');
}

/** Pull the first JSON object out of model text and validate it. null = invalid output. */
export function parseQualification(text: string): Qualification | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const parsed = QualificationSchema.safeParse(JSON.parse(text.slice(start, end + 1)));
    return parsed.success ? (parsed.data as Qualification) : null;
  } catch {
    return null;
  }
}

const SIGNALS = {
  financing: /pre-?approv|pre-?qualif|cash buyer|all[- ]cash|proof of funds|paying cash/i,
  timeline: /\bby (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|\bby (spring|summer|fall|winter)\b|\basap\b|this (week|weekend|month)|next month|within \d+ (days|weeks)|lease starts|move by|ready to (offer|list|move)/i,
  specifics: /\d\s?(br|bd|bed)\b|\bbedroom|\$\s?\d|\b\d+k\b|budget|sq ?ft|cap rate|\d+\s?%/i,
  motivation: /relocat|transfer|new job|growing family|new baby|downsiz|divorce|own \d+ rentals/i,
  cold: /just browsing|curious|someday|next year|not sure|no rush|\bmaybe\b/i,
};

export function categorize(message: string): Category {
  const m = message.toLowerCase();
  if (/\binvest|rental income|cash ?flow|cap rate|portfolio|duplex|triplex|fourplex|\bflip/.test(m)) return 'investor';
  if (/\bsell|selling|list(ing)? (my|our)|what.{0,25}worth|valuation/.test(m)) return 'seller';
  if (/\brent\b|\brental\b|\blease\b|apartment|renting/.test(m)) return 'renter';
  return 'buyer';
}

export function readinessFor(score: number): Readiness {
  return score >= 75 ? 'hot' : score >= 50 ? 'warm' : 'cold';
}

const NEXT_STEP: Record<Readiness, string> = {
  hot: 'call today',
  warm: 'follow up this week',
  cold: 'nurture with market updates',
};

/** Deterministic keyword scorer: same input, same result, no network. */
export function rulesQualify(lead: LeadInput): Qualification {
  const msg = lead.message;
  const category = categorize(msg);
  const found: string[] = [];
  let score = 40;
  if (SIGNALS.financing.test(msg)) {
    score += 20;
    found.push(/cash/i.test(msg) && !/pre-?approv/i.test(msg) ? 'cash ready' : 'pre-approved financing');
  }
  if (SIGNALS.timeline.test(msg)) {
    score += 15;
    found.push('a firm timeline');
  }
  if (SIGNALS.specifics.test(msg)) {
    score += 8;
    found.push('specific requirements');
  }
  if (SIGNALS.motivation.test(msg)) {
    score += 5;
    found.push(/relocat|transfer|new job/i.test(msg) ? 'a relocation' : 'strong motivation');
  }
  if (SIGNALS.cold.test(msg)) {
    score -= 15;
    found.push('no urgency yet');
  }
  if (msg.trim().length < 12) score = Math.min(score, 25);
  score = Math.max(0, Math.min(100, score));
  const readiness = readinessFor(score);
  const list =
    found.length === 0
      ? 'Few buying signals in the message'
      : found.length === 1
        ? found[0]
        : `${found.slice(0, -1).join(', ')} and ${found[found.length - 1]}`;
  const reason = `${list.charAt(0).toUpperCase()}${list.slice(1)}: ${NEXT_STEP[readiness]}.`;
  return { score, category, readiness, reason };
}

/** Test-only mock model output: what a well-behaved model would return. */
export function mockQualifyText(lead: LeadInput): string {
  const r = rulesQualify(lead);
  return JSON.stringify({ ...r, reason: `${lead.name.split(' ')[0]} shows ${r.reason.charAt(0).toLowerCase()}${r.reason.slice(1)}` });
}

export const SAMPLE_LEADS: (LeadInput & { label: string })[] = [
  {
    label: 'Relocating family, pre-approved, needs 4BR by March',
    name: 'Jasmine Landry',
    source: 'Zillow',
    message:
      "We're relocating from Houston for a new job. Pre-approved for $450k and need a 4BR near good schools by March.",
  },
  {
    label: 'Investor asking about duplex cash flow',
    name: 'Theo Guidry',
    source: 'Website',
    message: 'I own 3 rentals in Metairie. Looking for a duplex under $380k with at least 7% cap rate. Paying cash.',
  },
  {
    label: 'Homeowner curious what their house is worth',
    name: 'Bernadette Picou',
    source: 'Facebook ad',
    message: 'Just curious what my house in Gentilly is worth. Maybe selling next year, no rush.',
  },
];
