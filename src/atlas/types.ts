// @ts-nocheck
import type React from "react";
import { useState, useEffect } from "react";
import type { CSSProperties, ReactNode } from "react";
export type Entity = {
  [key: string]: any;
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  category?: string;
  status?: string;
  price?: number;
  value?: number;
  quantity?: number;
  image?: string;
  person?: string;
  email?: string;
  date?: string;
  time?: string;
  duration?: string;
  location?: string;
  role?: string;
  progress?: number;
  tag?: string;
  size?: string;
  type?: string;
  bedrooms?: number;
  area?: number;
  rating?: number;
  /** Nome de ícone do mapa em shared/blocks.tsx (ex.: "sparkles", "shield", "clock"). */
  icon?: string;
  /** Lista curta (itens de plano, destaques, inclusos). */
  items?: string[];
};
/**
 * Pares tipográficos prontos (carregados em styles.css):
 * modern = Plus Jakarta Sans · tech = Space Grotesk · editorial = Fraunces ·
 * luxury = Cormorant Garamond · friendly = Bricolage Grotesque ·
 * bold = Archivo largo · classic = Instrument Serif. Corpo: Geist.
 */
export type FontPair =
  | "modern"
  | "tech"
  | "editorial"
  | "luxury"
  | "friendly"
  | "bold"
  | "classic";
export type Theme = {
  mode: "light" | "dark";
  accent: string;
  accentText: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  line: string;
  serif?: boolean;
  radius?: number;
  /** Segunda cor dos degradês. Se ausente, é derivada do accent. */
  accent2?: string;
  font?: FontPair;
};
export type TemplateConfig = {
  schemaVersion: 1;
  templateId: string;
  locale: string;
  branding: { name: string; shortName: string; tagline: string };
  theme: Theme;
  content: any;
  collections: any;
};
export type TemplateProps = { config: TemplateConfig };
export type NavItem = {
  id: string;
  label: string;
  icon: ReactNode;
  count?: number;
};
export type CSSVars = CSSProperties & Record<`--${string}`, string | number>;
export const money = (value: number, locale = "pt-BR") =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 2,
  }).format(value);
export const compactMoney = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
const STRUCTURAL_KEYS = new Set(["stages", "plans", "faqs", "features", "highlights", "steps", "categories", "nav", "tabs", "hours", "links"]);
export const list = (c: TemplateConfig, key = "items"): Entity[] => {
  try {
    if (typeof localStorage !== "undefined") {
      const saved = localStorage.getItem(`lov3_atlas_${c.templateId}_${key}`);
      if (saved) return JSON.parse(saved);
      if (localStorage.getItem(`lov3_atlas_cleared_${c.templateId}`) === "1" && !STRUCTURAL_KEYS.has(key)) {
        return [];
      }
    }
  } catch {}
  return c.collections[key] || [];
};
export function useAtlasList(c: TemplateConfig, key = "items"): [Entity[], React.Dispatch<React.SetStateAction<Entity[]>>] {
  const [items, setItems] = useState<Entity[]>(() => list(c, key));
  useEffect(() => {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(`lov3_atlas_${c.templateId}_${key}`, JSON.stringify(items));
      }
    } catch {}
  }, [c.templateId, key, items]);
  return [items, setItems];
}
/** Texto de config.content com fallback. */
export const text = (c: TemplateConfig, key: string, fallback = "") =>
  c.content[key] ?? fallback;
export const asset = (name: string) =>
  name.startsWith("data:") ||
  name.startsWith("blob:") ||
  name.startsWith("https://") ||
  name.startsWith("/")
    ? name
    : `https://lovekingcode.lovable.app/atlas/${name}`;
export const makeId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
