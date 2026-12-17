// Read-only seed data for the fictional brokerage. Dates are relative to "now" so the
// demo always looks current. Visitor changes never touch this — they live in a cookie.
import type { Interaction, Lead, Stage } from './domain';

const DAY = 86_400_000;
export const daysAgo = (d: number, hour = 10) => {
  const t = new Date(Date.now() - d * DAY);
  t.setUTCHours(hour, 0, 0, 0);
  return t.toISOString();
};

type SeedLead = Omit<Lead, 'createdAt' | 'visitor'> & { ageDays: number };

const SEED: SeedLead[] = [
  { id: 'L-101', name: 'Marcus Hebert', source: 'Zillow', email: 'marcus.hebert@example.com', phone: '(504) 555-0142', message: 'Saw the 3BR on Magnolia St. We are pre-approved and want to see it this weekend.', score: 82, category: 'buyer', readiness: 'hot', reason: 'Pre-approved, a specific listing in mind and wants a showing this weekend.', agentId: 'maria', stage: 'New', qualifiedBy: 'ai', ageDays: 1 },
  { id: 'L-102', name: 'Renee Comeaux', source: 'Referral', email: 'renee.comeaux@example.com', phone: '(504) 555-0187', message: 'Thinking about listing our Broadmoor house this spring. What would it sell for?', score: 71, category: 'seller', readiness: 'warm', reason: 'Seller with a spring timeline asking for a valuation; no listing date yet.', agentId: 'andre', stage: 'New', qualifiedBy: 'ai', ageDays: 2 },
  { id: 'L-103', name: 'Tyler Nguyen', source: 'Website', email: 'tyler.nguyen@example.com', phone: '(504) 555-0119', message: 'Need a 2BR rental near the CBD, lease starts Feb 1. Budget $1,900/mo.', score: 68, category: 'renter', readiness: 'warm', reason: 'Clear budget and move date; rental leads convert fast but at lower value.', agentId: 'keisha', stage: 'Contacted', qualifiedBy: 'rules', ageDays: 4 },
  { id: 'L-104', name: 'Celeste Arceneaux', source: 'Open house', email: 'celeste.a@example.com', phone: '(504) 555-0163', message: 'Loved the Bayou St. John bungalow. Cash buyer, ready to offer if the inspection is clean.', score: 94, category: 'buyer', readiness: 'hot', reason: 'Cash buyer, already toured, ready to offer pending inspection.', agentId: 'maria', stage: 'Showing', qualifiedBy: 'ai', ageDays: 6 },
  { id: 'L-105', name: 'Darius Melancon', source: 'Facebook ad', email: 'darius.m@example.com', phone: '(504) 555-0108', message: 'I own 4 rentals in Mid-City. Looking for a fourplex with an 8% cap rate.', score: 77, category: 'investor', readiness: 'hot', reason: 'Experienced investor with a clear return target and an active search.', agentId: 'andre', stage: 'Showing', qualifiedBy: 'ai', ageDays: 9 },
  { id: 'L-106', name: 'Hannah Boudreaux', source: 'Zillow', email: 'hannah.b@example.com', phone: '(504) 555-0131', message: 'Just browsing neighborhoods for now, maybe buying next year.', score: 32, category: 'buyer', readiness: 'cold', reason: 'Early-stage browser with no financing or timeline yet.', agentId: 'maria', stage: 'Contacted', qualifiedBy: 'rules', ageDays: 12 },
  { id: 'L-107', name: 'Luis Ortega', source: 'Referral', email: 'luis.ortega@example.com', phone: '(504) 555-0175', message: 'Relocating for Ochsner, pre-approved for $520k, want Esplanade Ridge or Treme.', score: 90, category: 'buyer', readiness: 'hot', reason: 'Pre-approved relocation buyer with target neighborhoods and a start date.', agentId: 'maria', stage: 'Under Contract', qualifiedBy: 'ai', ageDays: 21 },
  { id: 'L-108', name: 'Priya Shah', source: 'Website', email: 'priya.shah@example.com', phone: '(504) 555-0156', message: 'Selling my Uptown condo, moving to Austin in 60 days.', score: 85, category: 'seller', readiness: 'hot', reason: 'Motivated seller with a fixed move date.', agentId: 'andre', stage: 'Closed', qualifiedBy: 'ai', ageDays: 48 },
];

export const SEED_LEADS: Lead[] = SEED.map(({ ageDays, ...l }) => ({ ...l, createdAt: daysAgo(ageDays, 9), visitor: false }));

const I = (leadId: string, type: Interaction['type'], text: string, d: number, h = 14): Interaction => ({ leadId, type, text, at: daysAgo(d, h) });

export const SEED_INTERACTIONS: Interaction[] = [
  I('L-101', 'note', 'Auto-reply sent with Magnolia St. listing sheet.', 1, 11),
  I('L-102', 'email', 'Sent comparable sales for Broadmoor (last 90 days).', 1, 15),
  I('L-103', 'call', 'Intro call: wants pet-friendly, walkable to work.', 3),
  I('L-103', 'stage', 'Stage changed: New → Contacted', 3, 15),
  I('L-104', 'showing', 'Toured 1418 N. Dupre St. with Maria.', 5),
  I('L-104', 'stage', 'Stage changed: Contacted → Showing', 5, 16),
  I('L-105', 'call', 'Reviewed rent rolls for two fourplexes in Mid-City.', 7),
  I('L-105', 'stage', 'Stage changed: Contacted → Showing', 6),
  I('L-106', 'email', 'Added to monthly market-update drip.', 10),
  I('L-107', 'showing', 'Second showing at 2418 Esplanade Ave.', 14),
  I('L-107', 'stage', 'Stage changed: Showing → Under Contract', 9),
  I('L-108', 'stage', 'Stage changed: Under Contract → Closed', 3),
];

export interface TxDoc {
  id: string;
  label: string;
  received: boolean;
}
export interface TxDeadline {
  type: 'inspection' | 'appraisal' | 'financing' | 'closing';
  label: string;
  offsetDays: number;
}

/** The one seeded transaction (Luis Ortega's purchase). */
export const TRANSACTION = {
  id: 'T-2418',
  leadId: 'L-107',
  address: '2418 Esplanade Ave, New Orleans, LA 70119',
  price: 489_000,
  buyer: 'Luis Ortega',
  agentId: 'maria',
  docs: [
    { id: 'purchase-agreement', label: 'Purchase agreement', received: true },
    { id: 'pre-approval', label: 'Pre-approval letter', received: true },
    { id: 'earnest-money', label: 'Earnest money receipt', received: true },
    { id: 'disclosure', label: "Seller's property disclosure", received: true },
    { id: 'insurance', label: 'Proof of insurance', received: false },
    { id: 'inspection-report', label: 'Inspection report', received: false },
    { id: 'appraisal-report', label: 'Appraisal report', received: false },
  ] as TxDoc[],
  deadlines: [
    { type: 'inspection', label: 'Inspection', offsetDays: 2 },
    { type: 'appraisal', label: 'Appraisal', offsetDays: 6 },
    { type: 'financing', label: 'Financing', offsetDays: 12 },
    { type: 'closing', label: 'Closing', offsetDays: 24 },
  ] as TxDeadline[],
};

export const SEED_STAGE: Record<string, Stage> = Object.fromEntries(SEED_LEADS.map((l) => [l.id, l.stage]));
