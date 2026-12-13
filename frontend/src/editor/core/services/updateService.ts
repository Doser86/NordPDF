export interface UpdateSummary {
  latest_version: string | null;
  latest_stable_version?: string | null;
  max_priority: "urgent" | "normal" | "minor" | "low";
  recommended_action?: string;
  any_breaking: boolean;
  migration_guides?: Array<{
    version: string;
    notes: string;
    url: string;
  }>;
}

export interface VersionUpdate {
  version: string;
  priority: "urgent" | "normal" | "minor" | "low";
  announcement: {
    title: string;
    message: string;
  };
  compatibility: {
    breaking_changes: boolean;
    breaking_description?: string;
    migration_guide_url?: string;
  };
}

export interface FullUpdateInfo {
  latest_version: string;
  latest_stable_version?: string;
  new_versions: VersionUpdate[];
}

export interface MachineInfo {
  machineType: string;
  activeSecurity: boolean;
  licenseType: string;
}

/** Public GitHub Releases feed; anonymous requests are limited to 60 an hour per IP, ample for one check per start. */
const RELEASES_API = "https://api.github.com/repos/Doser86/ViddePDF/releases?per_page=50";

interface GitHubRelease {
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  assets: Array<{ name: string; size: number }>;
}

/** Release notes are Markdown; the update dialog shows plain text. */
function plainNotes(markdown: string | null): string {
  return (markdown ?? "")
    .replace(/\r/g, "")
    .replace(/^#{1,6}\s+.*$/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface ReleaseNotesSection {
  /** Section heading from the notes ("New", "Fixed" …), or null for loose text. */
  title: string | null;
  items: string[];
  /** True for a plain paragraph (no bullets) outside any heading. */
  plain?: boolean;
}

export interface ReleaseNotes {
  version: string;
  sections: ReleaseNotesSection[];
}

/** Splits release-note Markdown into headed bullet lists ("**New**" / "## New" followed by "- …"). */
export function parseReleaseNotes(markdown: string | null): ReleaseNotesSection[] {
  const sections: ReleaseNotesSection[] = [];
  let current: ReleaseNotesSection | null = null;
  const clean = (t: string) =>
    t.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
  for (const raw of (markdown ?? "").replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const heading = /^(?:#{1,6}\s+(.+)|\*\*([^*]+)\*\*:?)$/.exec(line);
    if (heading) {
      current = { title: clean(heading[1] ?? heading[2]), items: [] };
      sections.push(current);
      continue;
    }
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    if (!bullet) {
      current = { title: null, items: [], plain: true };
      sections.push(current);
    } else if (!current || current.plain) {
      current = { title: null, items: [] };
      sections.push(current);
    }
    current.items.push(clean(bullet ? bullet[1] : line));
  }
  return sections.filter((s) => s.items.length > 0);
}

export class UpdateService {
  private releasesCache: Promise<GitHubRelease[]> | null = null;

  /**
   * Compare two version strings
   * @returns 1 if v1 > v2, -1 if v1 < v2, 0 if equal
   */
  compareVersions(version1: string, version2: string): number {
    const v1 = version1.split(".");
    const v2 = version2.split(".");

    for (let i = 0; i < v1.length || i < v2.length; i++) {
      const n1 = parseInt(v1[i]) || 0;
      const n2 = parseInt(v2[i]) || 0;

      if (n1 > n2) {
        return 1;
      } else if (n1 < n2) {
        return -1;
      }
    }

    return 0;
  }

  /** The ViddePDF release page, where every platform's installer is listed. */
  getDownloadUrl(_machineInfo: MachineInfo): string | null {
    return "https://github.com/Doser86/ViddePDF/releases/latest";
  }

  private releases(): Promise<GitHubRelease[]> {
    this.releasesCache ??= fetch(RELEASES_API, { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? (r.json() as Promise<GitHubRelease[]>) : []))
      .then((list) => list.filter((r) => !r.draft && !r.prerelease && /^v\d+\.\d+\.\d+$/.test(r.tag_name)))
      .catch(() => {
        this.releasesCache = null;
        return [];
      });
    return this.releasesCache;
  }

  /** Published releases newer than currentVersion, newest first. */
  private async newerReleases(currentVersion: string): Promise<GitHubRelease[]> {
    const list = await this.releases();
    return list
      .filter((r) => this.compareVersions(r.tag_name.slice(1), currentVersion) > 0)
      .sort((a, b) => this.compareVersions(b.tag_name.slice(1), a.tag_name.slice(1)));
  }

  async getUpdateSummary(currentVersion: string, _machineInfo: MachineInfo): Promise<UpdateSummary | null> {
    const newer = await this.newerReleases(currentVersion);
    if (!newer.length) return null;
    const latest = newer[0].tag_name.slice(1);
    return { latest_version: latest, latest_stable_version: latest, max_priority: "normal", any_breaking: false };
  }

  async getFullUpdateInfo(currentVersion: string, _machineInfo: MachineInfo): Promise<FullUpdateInfo | null> {
    const newer = await this.newerReleases(currentVersion);
    if (!newer.length) return null;
    const latest = newer[0].tag_name.slice(1);
    return {
      latest_version: latest,
      latest_stable_version: latest,
      new_versions: newer.map((r) => ({
        version: r.tag_name.slice(1),
        priority: "normal",
        announcement: { title: r.name ?? `ViddePDF ${r.tag_name.slice(1)}`, message: plainNotes(r.body) },
        compatibility: { breaking_changes: false },
      })),
    };
  }

  /** Notes of every release newer than currentVersion, newest first. */
  async getReleaseNotes(currentVersion: string): Promise<ReleaseNotes[]> {
    const newer = await this.newerReleases(currentVersion);
    return newer.map((r) => ({ version: r.tag_name.slice(1), sections: parseReleaseNotes(r.body) }));
  }

  /**
   * Size in bytes of the newest release's installer whose file name ends with one of the suffixes
   * (for example "-win-x64.exe"), or null when the release or the file is missing.
   */
  async getInstallerSize(currentVersion: string, suffixes: string[]): Promise<number | null> {
    const newer = await this.newerReleases(currentVersion);
    const asset = newer[0]?.assets.find((a) => suffixes.some((s) => a.name.endsWith(s)));
    return asset?.size ?? null;
  }
}

export const updateService = new UpdateService();
