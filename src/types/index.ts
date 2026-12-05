export type SubscriptionStatus = 'supported' | 'partial' | 'contact' | 'official-only' | 'unknown';
export type CompatStatus = 'yes' | 'plan' | 'contact' | 'no' | 'unknown';
export type PlanGroup = 'cycle' | 'annualPack' | 'traffic' | 'custom';
export type CycleKey = 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'biennial' | 'triennial' | 'once';

export interface Plan {
  id: string;
  name: string;
  group: PlanGroup;
  trafficGB: number | null;
  monthlyAllowance: boolean;
  prices: Partial<Record<CycleKey, number>>;
  note: string | null;
  couponEligible: boolean | null;
}

export interface Coupon {
  code: string;
  rate: number | null;
  discountText: string | null;
  appliesTo: string | null;
  excludes: string | null;
  limit: string | null;
}

export interface RegionRow {
  region: string;
  nodes: number;
  responded?: number;
  avgMs?: number | null;
  minMs?: number | null;
  maxMs?: number | null;
  speedMBs?: number;
  speedMbps?: number;
  tlsMs?: number;
}

export interface Benchmark {
  type: 'slot-latency' | 'vendor-speed' | 'vendor-connectivity' | 'owner-test';
  title: string;
  when: string;
  date: string | null;
  slot?: string | null;
  summary?: { avgMs: number; minMs: number; maxMs: number; nodes: number; responded: number } | null;
  regions: RegionRow[];
  details: string[];
  pending: boolean;
}

export interface Brand {
  id: string;
  slug: string;
  order: number;
  name: string;
  shortName: string;
  nameEn: string;
  aliases: string[];
  officialSite: string | null;
  summary: string;
  promoUrl: string;
  founded: string | null;
  positioning: string | null;
  regionsText: string | null;
  regionCounts: string | null;
  regions: string[];
  lineType: string | null;
  protocols: string[];
  multiplier: string | null;
  plans: Plan[];
  longTermRules: string[];
  trafficRules: string[];
  devices: string | null;
  systemsText: string | null;
  os: string[];
  usage: string | null;
  subscriptionText: string | null;
  thirdPartyText: string | null;
  streaming: string[];
  ai: string[];
  coupon: Coupon | null;
  support: string | null;
  supportHours: string | null;
  refund: string | null;
  trial: string | null;
  payment: string | null;
  benchmarks: Benchmark[];
  subscription: { status: SubscriptionStatus; discouraged: boolean; note: string; howTo: string; scope?: string };
  clients: Record<string, CompatStatus>;
  pros: string[];
  limits: string[];
  audience: string[];
  source: string;
  verifiedAt: string;
}
