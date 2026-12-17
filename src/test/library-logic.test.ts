import { describe, expect, it } from "vitest";

import { libraryCatalog, libraryZones } from "@/lib/library-data";
import {
  createSeatMap,
  expandAbbreviations,
  getZoneRecommendation,
  rankBooks,
  extendMembershipExpiry,
  recommendFromLoans,
  upvoteRequest,
  sortBookRequests,
} from "@/lib/library-logic";
import { initialBookRequests } from "@/lib/academic-data";

describe("library demo logic", () => {
  it("extends the existing expiry by one year rather than renewing from today", () => {
    expect(extendMembershipExpiry("2027-01-15T23:59:59Z")).toBe("2028-01-15T23:59:59.000Z");
    expect(extendMembershipExpiry("2028-02-29T23:59:59Z")).toBe("2029-02-28T23:59:59.000Z");
  });

  it("allows only one upvote per request for the current browser session", () => {
    const id = initialBookRequests[0]!.id;
    const once = upvoteRequest(initialBookRequests, [], id);
    const twice = upvoteRequest(once.requests, once.votedIds, id);
    expect(twice.requests[0]!.votes).toBe(initialBookRequests[0]!.votes + 1);
    expect(twice.votedIds).toEqual([id]);
  });

  it("sorts requests by most votes without changing the original list", () => {
    const requests = [...initialBookRequests].reverse();
    expect(sortBookRequests(requests).map((request) => request.votes)).toEqual([32, 24, 18]);
    expect(requests[0]!.votes).toBe(18);
  });

  it("recommends matching borrowed subjects without recommending current loans", () => {
    const borrowed = [libraryCatalog[0]!.id];
    const recommendations = recommendFromLoans(borrowed);
    expect(recommendations).toHaveLength(3);
    expect(recommendations.some((book) => borrowed.includes(book.id))).toBe(false);
    expect(recommendations).toEqual(rankBooks([libraryCatalog[0]!.courseCode, ...libraryCatalog[0]!.topics].join(" "), libraryCatalog.filter((book) => !borrowed.includes(book.id))).slice(0, 3).map((match) => match.book));
  });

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