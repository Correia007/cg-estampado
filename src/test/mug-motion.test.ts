import { describe, expect, it } from "vitest";
import { mugAngle } from "../atlas/templates/mug-motion";

describe("Mug scroll rotation", () => {
  it("completes exactly one full revolution", () => {
    expect(mugAngle(1) - mugAngle(0)).toBeCloseTo(-Math.PI * 2);
  });
  it("reverses with scroll and clamps at the section edges", () => {
    expect(mugAngle(0.5) - mugAngle(0)).toBeCloseTo(-Math.PI);
    expect(mugAngle(-1)).toBe(mugAngle(0));
    expect(mugAngle(2)).toBe(mugAngle(1));
  });
});