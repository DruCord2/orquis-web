// Reads public release and repository data from the GitHub REST API in the visitor's browser.
// The site is static, so new installers appear without a rebuild.
// Responses are cached for 10 minutes in sessionStorage to stay well under the
// unauthenticated rate limit (60 requests per hour per visitor).

import { installer, repo } from '../config';

export interface Build {
  tag: string;
  title: string;
  commit: string;
  publishedAt: Date;
  prerelease: boolean;
  pageUrl: string;
  downloadUrl: string;
  size: number;
  sha256: string | null;
  checksumUrl: string | null;
}

export interface RepoStats {
  stars: number;
  forks: number;
  openIssues: number;
  pushedAt: Date;
  license: string | null;
}

const TTL = 10 * 60 * 1000;

async function cached<T>(key: string, url: string): Promise<T> {
  try {
    const hit = sessionStorage.getItem(key);
    if (hit) {
      const { at, data } = JSON.parse(hit);
      if (Date.now() - at < TTL) return data as T;
    }
  } catch {
    /* storage unavailable: fetch every time */
  }
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(res.status === 403 ? 'rate-limited' : `http-${res.status}`);
  const data = (await res.json()) as T;
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* ignore */
  }
  return data;
}

interface ApiAsset {
  name: string;
  size: number;
  browser_download_url: string;
  digest?: string | null;
}
interface ApiRelease {
  tag_name: string;
  name: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string;
  html_url: string;
  target_commitish: string;
  assets: ApiAsset[];
}

let buildsPromise: Promise<Build[]> | null = null;

/** Windows builds, newest first. One request per page, shared by every caller. */
export function getBuilds(): Promise<Build[]> {
  buildsPromise ??= loadBuilds();
  return buildsPromise;
}

async function loadBuilds(): Promise<Build[]> {
  const releases = await cached<ApiRelease[]>(
    'orqis-releases',
    `${repo.api}/releases?per_page=30`,
  );
  return releases
    .filter((r) => !r.draft)
    .map((r) => {
      const exe = r.assets.find((a) => a.name === installer.asset);
      if (!exe) return null;
      const sum = r.assets.find((a) => a.name === installer.checksum);
      const fromTag = r.tag_name.startsWith(installer.tagPrefix)
        ? r.tag_name.slice(installer.tagPrefix.length)
        : r.target_commitish;
      const digest = exe.digest?.startsWith('sha256:') ? exe.digest.slice(7) : null;
      return {
        tag: r.tag_name,
        title: r.name || r.tag_name,
        commit: /^[0-9a-f]{7,40}$/i.test(fromTag) ? fromTag.slice(0, 7) : '',
        publishedAt: new Date(r.published_at),
        prerelease: r.prerelease,
        pageUrl: r.html_url,
        downloadUrl: exe.browser_download_url,
        size: exe.size,
        sha256: digest,
        checksumUrl: sum?.browser_download_url ?? null,
      } satisfies Build;
    })
    .filter((b): b is Build => b !== null)
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

export async function getRepoStats(): Promise<RepoStats> {
  const r = await cached<{
    stargazers_count: number;
    forks_count: number;
    open_issues_count: number;
    pushed_at: string;
    license: { spdx_id: string } | null;
  }>('orqis-repo', repo.api);
  return {
    stars: r.stargazers_count,
    forks: r.forks_count,
    openIssues: r.open_issues_count,
    pushedAt: new Date(r.pushed_at),
    license: r.license?.spdx_id ?? null,
  };
}

// Formatting helpers --------------------------------------------------------

export const formatSize = (bytes: number) =>
  bytes >= 1e9 ? `${(bytes / 1e9).toFixed(2)} GB` : `${Math.round(bytes / 1e6)} MB`;

export const formatDate = (d: Date) =>
  d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

export function timeAgo(d: Date): string {
  const s = (Date.now() - d.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [30, 'day'],
    [12, 'month'],
    [Infinity, 'year'],
  ];
  let v = s;
  for (const [size, unit] of steps) {
    if (Math.abs(v) < size) return rtf.format(-Math.round(v), unit);
    v /= size;
  }
  return formatDate(d);
}

export const compact = (n: number) =>
  new Intl.NumberFormat(undefined, { notation: 'compact' }).format(n);

/** Best guess at the visitor's OS, used only to tailor the download message. */
export function detectOS(): 'windows' | 'mac' | 'linux' | 'mobile' | 'other' {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string; mobile?: boolean } };
  const p = (nav.userAgentData?.platform || navigator.userAgent).toLowerCase();
  if (nav.userAgentData?.mobile || /android|iphone|ipad|mobile/.test(p)) return 'mobile';
  if (p.includes('win')) return 'windows';
  if (p.includes('mac')) return 'mac';
  if (p.includes('linux') || p.includes('cros')) return 'linux';
  return 'other';
}
