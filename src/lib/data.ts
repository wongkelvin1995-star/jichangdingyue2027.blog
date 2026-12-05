import type { Brand, Benchmark } from '../types';
import images from '../data/benchmarks/images.json';

const files = import.meta.glob<{ default: Brand }>('../data/airports/*.json', { eager: true });
export const brands: Brand[] = Object.values(files).map((m) => m.default).sort((a, b) => a.order - b.order);
export const bySlug = (slug: string) => brands.find((b) => b.slug === slug);
export const verifiedAt = brands[0]?.verifiedAt ?? '';

export const planCount = brands.reduce((s, b) => s + b.plans.length, 0);
export const thirdParty = brands.filter((b) => ['supported', 'partial', 'contact'].includes(b.subscription.status));
export const officialOnly = brands.filter((b) => b.subscription.status === 'official-only');
export const unconfirmed = brands.filter((b) => b.subscription.status === 'unknown');

export const hasData = (b: Benchmark) => !b.pending && (b.regions.length > 0 || b.details.length > 0);
export const reportBrands = brands.filter((b) => b.benchmarks.some(hasData));

export const slotReports = brands
  .flatMap((brand) => brand.benchmarks.filter((x) => x.type === 'slot-latency' && x.summary).map((report) => ({ brand, report })))
  .sort((a, b) => (a.report.slot ?? '').localeCompare(b.report.slot ?? ''));

export const speedReports = brands
  .flatMap((brand) => brand.benchmarks.filter((x) => x.type === 'vendor-speed').map((report) => ({ brand, report })))
  .sort((a, b) => (b.report.date ?? '').localeCompare(a.report.date ?? ''));

type ImageInfo = { src: string; width: number; height: number; small: string; smallWidth: number };
export const slotImage = (slug: string) => (images as Record<string, ImageInfo>)[`${slug}-slot`] ?? null;

export const slim = (list: Brand[]) => list.map((b) => ({ ...b, benchmarks: [], trafficRules: [] }));
