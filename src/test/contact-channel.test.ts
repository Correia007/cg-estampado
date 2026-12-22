import { describe, expect, it } from "vitest";
import { contactTarget } from "../atlas/templates/cg-parts";
import type { TemplateConfig } from "../atlas/types";

const make = (whatsapp: string) =>
  ({ content: { whatsapp, instagram: "https://www.instagram.com/c.g_estampas_personalizados/" }, collections: {} }) as unknown as TemplateConfig;

describe("Quote requests", () => {
  it("go to the official Instagram while no WhatsApp number is set", () => {
    const target = contactTarget(make(""), "Caneca personalizada · 02");
    expect(target.channel).toBe("instagram");
    expect(target.url).toBe("https://www.instagram.com/c.g_estampas_personalizados/");
    expect(target.notice).toContain("Caneca personalizada · 02");
  });

  it("open WhatsApp naming the chosen piece once a number is set", () => {
    const target = contactTarget(make("+55 44 99991-1430"), "Caneca personalizada · 02");
    expect(target.channel).toBe("whatsapp");
    expect(target.url.startsWith("https://wa.me/5544999911430?text=")).toBe(true);
    expect(decodeURIComponent(target.url)).toContain("Caneca personalizada · 02");
  });
});
