import { describe, expect, it } from "vitest";
import { PROJECT_TYPE_META, PROJECT_STATUS_META } from "@/mission/components/projectMeta";
import { PROJECT_TYPES, PROJECT_STATUSES } from "@/mission/types";

describe("projectMeta", () => {
  it("defines type metadata for every ProjectType", () => {
    PROJECT_TYPES.forEach((type) => {
      expect(PROJECT_TYPE_META[type]).toBeDefined();
      expect(PROJECT_TYPE_META[type].label.length).toBeGreaterThan(0);
    });
  });

  it("defines status metadata for every ProjectStatus", () => {
    PROJECT_STATUSES.forEach((status) => {
      expect(PROJECT_STATUS_META[status]).toBeDefined();
      expect(PROJECT_STATUS_META[status].label.length).toBeGreaterThan(0);
    });
  });
});
