import { describe, expect, it } from "vitest";

import {
  appendEntry,
  canApproveOrDownload,
  createMockSimilarity,
  getSimilarityLevel,
  MOCK_GENERATION_DELAY_MS,
  nextOwnershipRecordId,
  type DesignCandidate,
  type OwnershipRecord,
} from "@/lib/jewelai";

const passedDesign: DesignCandidate = {
  id: "candidate-1",
  prompt: "An emerald ring in 18k gold",
  imageLabel: "Gold ring",
  imageUrl: "/ring.jpg",
  similarity: 25,
  quality: "Pass",
  scanComplete: true,
  qualityChecked: true,
  status: "Draft",
  createdAt: "2026-12-04T17:00:00.000Z",
};

describe("JewelAI mock design rules", () => {
  it("keeps randomized similarity scores between 5% and 95%", () => {
    expect(createMockSimilarity(() => 0)).toBe(5);
    expect(createMockSimilarity(() => 0.999999)).toBe(95);
  });

  it("classifies 34% as Low and 35% as Medium", () => {
    expect(getSimilarityLevel(34)).toBe("Low");
    expect(getSimilarityLevel(35)).toBe("Medium");
  });

  it("classifies 69% as Medium and 70% as High", () => {
    expect(getSimilarityLevel(69)).toBe("Medium");
    expect(getSimilarityLevel(70)).toBe("High");
  });

  it("allows approval and download only when both checks pass below the High threshold", () => {
    expect(canApproveOrDownload(passedDesign)).toBe(true);
    expect(canApproveOrDownload({ ...passedDesign, similarity: 70 })).toBe(false);
  });

  it("blocks approval and download when quality fails or either check is incomplete", () => {
    expect(canApproveOrDownload({ ...passedDesign, quality: "Fail" })).toBe(false);
    expect(canApproveOrDownload({ ...passedDesign, scanComplete: false })).toBe(false);
    expect(canApproveOrDownload({ ...passedDesign, qualityChecked: false })).toBe(false);
  });

  it("uses the requested two-second mock generation delay", () => {
    expect(MOCK_GENERATION_DELAY_MS).toBe(2000);
  });

  it("starts ownership records at DR-2026-0001", () => {
    const records: OwnershipRecord[] = [];
    expect(nextOwnershipRecordId(records, new Date("2026-12-04T17:00:00.000Z"))).toBe("DR-2026-0001");
  });

  it("appends history without changing earlier entries", () => {
    const first = { recordId: "DR-2026-0001", status: "Approved" };
    const original = [first];
    const next = appendEntry(original, { recordId: "DR-2026-0002", status: "Downloaded" });

    expect(next).toHaveLength(2);
    expect(next[0]).toBe(first);
    expect(original).toHaveLength(1);
  });
});