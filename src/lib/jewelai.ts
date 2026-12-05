export interface DemoUser {
  id: string;
  name: string;
  email: string;
}

export type SimilarityLevel = "Low" | "Medium" | "High";
export type QualityResult = "Pass" | "Fail";
export type DesignStatus = "Draft" | "Approved" | "Under review";
export type RecordStatus = "Approved" | "Downloaded";

export interface DesignImageSource {
  label: string;
  url: string;
}

export interface DesignCandidate {
  id: string;
  prompt: string;
  imageLabel: string;
  imageUrl: string;
  similarity: number;
  quality: QualityResult;
  scanComplete: boolean;
  qualityChecked: boolean;
  status: DesignStatus;
  createdAt: string;
}

export interface OwnershipRecord {
  recordId: string;
  designId: string;
  designName: string;
  imageUrl: string;
  user: string;
  prompt: string;
  imageFingerprint: string;
  similarity: number;
  quality: QualityResult;
  status: RecordStatus;
  timestamp: string;
}

export interface DownloadLogEntry {
  id: string;
  recordId: string;
  timestamp: string;
}

export const DEMO_PASSWORD = "jewelai123";
export const MOCK_GENERATION_DELAY_MS = 2000;
export const HIGH_SIMILARITY_THRESHOLD = 70;

export const DEMO_USERS: DemoUser[] = [
  { id: "jeweller-a", name: "Jeweller A", email: "jeweller.a@jewelai.demo" },
  { id: "jeweller-b", name: "Jeweller B", email: "jeweller.b@jewelai.demo" },
  { id: "jeweller-c", name: "Jeweller C", email: "jeweller.c@jewelai.demo" },
];

const ACTIVE_USER_KEY = "jewelai:active-user";
const userKey = (userId: string, collection: string) => `jewelai:${collection}:${userId}`;

export function authenticateDemoUser(email: string, password: string): DemoUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  return DEMO_USERS.find((user) => user.email === normalizedEmail && password === DEMO_PASSWORD) ?? null;
}

export function getCurrentDemoUser(): DemoUser | null {
  if (typeof window === "undefined") return null;
  try {
    const userId = window.localStorage.getItem(ACTIVE_USER_KEY);
    return DEMO_USERS.find((user) => user.id === userId) ?? null;
  } catch {
    return null;
  }
}

export function startDemoSession(user: DemoUser): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACTIVE_USER_KEY, user.id);
}

export function endDemoSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACTIVE_USER_KEY);
}

export function createMockSimilarity(random: () => number = Math.random): number {
  const sample = Math.max(0, Math.min(random(), 1 - Number.EPSILON));
  return 5 + Math.floor(sample * 91);
}

export function getSimilarityLevel(score: number): SimilarityLevel {
  if (score < 35) return "Low";
  if (score < HIGH_SIMILARITY_THRESHOLD) return "Medium";
  return "High";
}

export function canApproveOrDownload(design: Pick<DesignCandidate, "similarity" | "quality" | "scanComplete" | "qualityChecked">): boolean {
  return (
    design.scanComplete &&
    design.qualityChecked &&
    design.quality === "Pass" &&
    design.similarity < HIGH_SIMILARITY_THRESHOLD
  );
}

export function makeMockDesigns(
  prompt: string,
  images: readonly DesignImageSource[],
  random: () => number = Math.random,
  createdAt: Date = new Date(),
): DesignCandidate[] {
  return images.map((image, index) => ({
    id: `${createdAt.getTime()}-${index}-${Math.floor(random() * 1_000_000).toString(36)}`,
    prompt,
    imageLabel: image.label,
    imageUrl: image.url,
    similarity: createMockSimilarity(random),
    quality: random() > 0.15 ? "Pass" : "Fail",
    scanComplete: true,
    qualityChecked: true,
    status: "Draft",
    createdAt: createdAt.toISOString(),
  }));
}

function readArray<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(key);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeArray<T>(key: string, entries: readonly T[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(entries));
}

export function appendEntry<T>(entries: readonly T[], ...newEntries: T[]): T[] {
  return [...entries, ...newEntries];
}

export function loadDesigns(userId: string): DesignCandidate[] {
  return readArray<DesignCandidate>(userKey(userId, "designs"));
}

export function saveDesigns(userId: string, designs: readonly DesignCandidate[]): void {
  writeArray(userKey(userId, "designs"), designs);
}

export function loadOwnershipRecords(userId: string): OwnershipRecord[] {
  return readArray<OwnershipRecord>(userKey(userId, "records"));
}

export function saveOwnershipRecords(userId: string, records: readonly OwnershipRecord[]): void {
  writeArray(userKey(userId, "records"), records);
}

export function loadDownloadLog(userId: string): DownloadLogEntry[] {
  return readArray<DownloadLogEntry>(userKey(userId, "downloads"));
}

export function saveDownloadLog(userId: string, entries: readonly DownloadLogEntry[]): void {
  writeArray(userKey(userId, "downloads"), entries);
}

export function nextOwnershipRecordId(records: readonly OwnershipRecord[], timestamp: Date): string {
  const prefix = `DR-${timestamp.getUTCFullYear()}-`;
  const lastSequence = records.reduce((highest, record) => {
    if (!record.recordId.startsWith(prefix)) return highest;
    const sequence = Number.parseInt(record.recordId.slice(prefix.length), 10);
    return Number.isNaN(sequence) ? highest : Math.max(highest, sequence);
  }, 0);
  return `${prefix}${String(lastSequence + 1).padStart(4, "0")}`;
}

export function createOwnershipRecord(
  design: DesignCandidate,
  user: string,
  records: readonly OwnershipRecord[],
  status: RecordStatus,
  timestamp: Date = new Date(),
  random: () => number = Math.random,
): OwnershipRecord {
  const fingerprint = Array.from({ length: 32 }, () => Math.floor(random() * 16).toString(16)).join("");
  return {
    recordId: nextOwnershipRecordId(records, timestamp),
    designId: design.id,
    designName: design.imageLabel,
    imageUrl: design.imageUrl,
    user,
    prompt: design.prompt,
    imageFingerprint: fingerprint,
    similarity: design.similarity,
    quality: design.quality,
    status,
    timestamp: timestamp.toISOString(),
  };
}

export function createDownloadLogEntry(
  recordId: string,
  existingEntries: readonly DownloadLogEntry[],
  timestamp: Date = new Date(),
): DownloadLogEntry {
  return {
    id: `${recordId}-${existingEntries.length + 1}-${timestamp.getTime()}`,
    recordId,
    timestamp: timestamp.toISOString(),
  };
}