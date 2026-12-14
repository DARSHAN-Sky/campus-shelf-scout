import { describe, expect, it } from "vitest";

import { libraryCatalog, libraryZones } from "@/lib/library-data";
import {
  createSeatMap,
  expandAbbreviations,
  getZoneRecommendation,
  rankBooks,
} from "@/lib/library-logic";

describe("library demo logic", () => {
  it("expands the requested course abbreviations before searching", () => {
    const expanded = expandAbbreviations("CNN, NLP, ML, CV and DSA");
    expect(expanded).toContain("convolutional neural network");
    expect(expanded).toContain("natural language processing");
    expect(expanded).toContain("data structures algorithms");
  });

  it("ranks natural-language processing books for an NLP query", () => {
    const matches = rankBooks("NLP language models and tokenization");
    expect(matches[0]?.book.id).toBe("speech-language-processing");
    expect(matches[0]?.score).toBeGreaterThan(0);
  });

  it("recommends the quietest alternate floor at high occupancy", () => {
    const recommendation = getZoneRecommendation(libraryZones[0]!, 22, 24);
    expect(recommendation.kind).toBe("move");
    if (recommendation.kind === "move") {
      expect(recommendation.destination.id).toBe("reference");
    }
  });

  it("keeps the student in their current zone below the high-occupancy threshold", () => {
    const recommendation = getZoneRecommendation(libraryZones[0]!, 18, 24);
    expect(recommendation).toEqual({ kind: "stay", occupancyPercent: 75 });
  });

  it("creates a seat map with exactly the requested number of occupied seats", () => {
    const seatMap = createSeatMap(24, 9, 3);
    expect(seatMap).toHaveLength(24);
    expect(seatMap.filter(Boolean)).toHaveLength(9);
  });

  it("contains the requested twelve sample textbooks", () => {
    expect(libraryCatalog).toHaveLength(12);
  });
});