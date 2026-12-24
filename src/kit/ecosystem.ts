import rawData from "../data/ecosystem.generated.json";

export interface OrgMeta {
  id: string;
  name: string;
  hex: string;
  iconUrl: string;
}

export interface GroupMeta {
  id: string;
  name: string;
  hex: string;
  iconUrl: string;
}

export interface EcosystemEntry {
  id: string;
  name: string;
  tier: number;
  group: string | null;
  domain: string;
  phase: string;
  c1Hex: string;
  c2Hex: string;
  c3Hex: string;
  iconUrl: string;
  fallbackIconUrl: string;
  defaultTagline: string;
}

interface EcosystemData {
  org: OrgMeta;
  groups: Record<string, GroupMeta>;
  entries: Record<string, EcosystemEntry>;
}

const data = rawData as EcosystemData;

export function getOrg(): OrgMeta {
  return data.org;
}

export function getGroup(id: string | null): GroupMeta | null {
  if (!id) return null;
  return data.groups[id] ?? null;
}

export function getEntry(id: string): EcosystemEntry | null {
  return data.entries[id] ?? null;
}

export function listEntryIds(): string[] {
  return Object.keys(data.entries);
}
