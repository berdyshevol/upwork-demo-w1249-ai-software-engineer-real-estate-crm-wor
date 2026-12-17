// Shared, pure domain definitions. Safe to import from server and client code.

export const STAGES = ['New', 'Contacted', 'Showing', 'Under Contract', 'Closed'] as const;
export type Stage = (typeof STAGES)[number];

export const CATEGORIES = ['buyer', 'seller', 'renter', 'investor'] as const;
export type Category = (typeof CATEGORIES)[number];

export const READINESS = ['hot', 'warm', 'cold'] as const;
export type Readiness = (typeof READINESS)[number];

export type QualifiedBy = 'ai' | 'rules';

export const SOURCES = ['Zillow', 'Website', 'Referral', 'Open house', 'Facebook ad', 'Walk-in'] as const;

export interface Agent {
  id: string;
  name: string;
  title: string;
  specialty: Category[];
}

/** Seeded, read-only. Routing uses these fixed specialties (FR4). */
export const AGENTS: Agent[] = [
  { id: 'maria', name: 'Maria Thibodeaux', title: 'Buyer specialist', specialty: ['buyer'] },
  { id: 'andre', name: 'Andre Fontenot', title: 'Listings & investment', specialty: ['seller', 'investor'] },
  { id: 'keisha', name: 'Keisha Broussard', title: 'Rentals & leasing', specialty: ['renter'] },
];

export function routeAgent(category: Category): Agent {
  return AGENTS.find((a) => a.specialty.includes(category)) ?? AGENTS[0];
}

export function agentById(id: string): Agent {
  return AGENTS.find((a) => a.id === id) ?? AGENTS[0];
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export interface Qualification {
  score: number;
  category: Category;
  readiness: Readiness;
  reason: string;
}

export interface Lead extends Qualification {
  id: string;
  name: string;
  source: string;
  message: string;
  email?: string;
  phone?: string;
  agentId: string;
  stage: Stage;
  qualifiedBy: QualifiedBy;
  createdAt: string;
  visitor: boolean;
}

export interface Interaction {
  leadId: string;
  type: 'call' | 'email' | 'text' | 'showing' | 'note' | 'stage' | 'created' | 'qualified';
  text: string;
  at: string;
}
