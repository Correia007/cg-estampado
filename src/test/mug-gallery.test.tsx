import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MugGallery } from "../atlas/templates/mug-gallery";

afterEach(cleanup);

describe("Mug personalization", () => {
  it("references the selected mug rather than a generic request", () => {
    const onQuote = vi.fn();
    render(<MugGallery items={[
      { id: "one", title: "Caneca personalizada · 01", image: "/one.jpg" },
      { id: "two", title: "Caneca personalizada · 02", image: "/two.jpg" },
    ]} onOpen={vi.fn()} onQuote={onQuote} />);
    fireEvent.click(screen.getByRole("button", { name: "Quero personalizar: Caneca personalizada · 02" }));
    expect(onQuote).toHaveBeenCalledExactlyOnceWith("Caneca personalizada · 02");
  });
});