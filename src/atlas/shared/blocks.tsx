// @ts-nocheck
/*
 * Atlas Pro · blocos de seção para sites.
 * Tudo que aparece na tela vem de config.content / config.collections,
 * então adaptar um cliente = editar o JSON de config.
 */
import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  Baby,
  BadgeCheck,
  BatteryCharging,
  Beer,
  Bike,
  Bone,
  BookOpen,
  Box,
  Briefcase,
  Building2,
  CakeSlice,
  Calculator,
  CalendarCheck,
  Camera,
  Car,
  Cat,
  Check,
  Church,
  Clock,
  Cloud,
  Coffee,
  CreditCard,
  Dog,
  Droplet,
  Dumbbell,
  Eye,
  Feather,
  FileText,
  Flame,
  Flower2,
  Gem,
  Gift,
  Inbox,
  Globe,
  GraduationCap,
  HandHeart,
  Handshake,
  HardHat,
  Headphones,
  Heart,
  House,
  KeyRound,
  Languages,
  Laptop,
  Layers,
  LayoutGrid,
  Leaf,
  LockKeyhole,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Mic,
  Monitor,
  Mountain,
  Music,
  Package,
  Paintbrush,
  Palette,
  PawPrint,
  PenTool,
  Percent,
  Phone,
  Pill,
  Plane,
  Quote,
  ReceiptText,
  Recycle,
  Rocket,
  Ruler,
  Scale,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Smile,
  Sparkle,
  Sparkles,
  SprayCan,
  Star,
  Stethoscope,
  Sun,
  Tag,
  Target,
  Timer,
  Trees,
  TrendingUp,
  Truck,
  UserRound,
  Users,
  UtensilsCrossed,
  Video,
  Wallet,
  Wheat,
  Wifi,
  Wine,
  Wrench,
  Zap,
  BedDouble,
  type LucideIcon,
} from "lucide-react";
import type { Entity, TemplateConfig } from "../types";
import { money } from "../types";
import { AvatarStack, Button, Photo, Rich, plain } from "./ui";

/* ───────────────────────── Ícones por nome ───────────────────────── */

export const ICONS: Record<string, LucideIcon> = {
  activity: Activity,
  award: Award,
  baby: Baby,
  badge: BadgeCheck,
  battery: BatteryCharging,
  bed: BedDouble,
  beer: Beer,
  bike: Bike,
  bone: Bone,
  book: BookOpen,
  box: Box,
  briefcase: Briefcase,
  building: Building2,
  cake: CakeSlice,
  calculator: Calculator,
  calendar: CalendarCheck,
  camera: Camera,
  car: Car,
  cat: Cat,
  chart: TrendingUp,
  chat: MessageCircle,
  check: Check,
  church: Church,
  clock: Clock,
  cloud: Cloud,
  coffee: Coffee,
  card: CreditCard,
  dog: Dog,
  drop: Droplet,
  dumbbell: Dumbbell,
  eye: Eye,
  feather: Feather,
  file: FileText,
  flame: Flame,
  flower: Flower2,
  gem: Gem,
  gift: Gift,
  inbox: Inbox,
  globe: Globe,
  graduation: GraduationCap,
  care: HandHeart,
  handshake: Handshake,
  helmet: HardHat,
  headphones: Headphones,
  heart: Heart,
  home: House,
  key: KeyRound,
  languages: Languages,
  laptop: Laptop,
  layers: Layers,
  grid: LayoutGrid,
  leaf: Leaf,
  lock: LockKeyhole,
  map: MapIcon,
  pin: MapPin,
  mic: Mic,
  monitor: Monitor,
  mountain: Mountain,
  music: Music,
  package: Package,
  brush: Paintbrush,
  palette: Palette,
  paw: PawPrint,
  pen: PenTool,
  percent: Percent,
  phone: Phone,
  pill: Pill,
  plane: Plane,
  receipt: ReceiptText,
  recycle: Recycle,
  rocket: Rocket,
  ruler: Ruler,
  scale: Scale,
  scissors: Scissors,
  shield: ShieldCheck,
  bag: ShoppingBag,
  smile: Smile,
  sparkle: Sparkle,
  sparkles: Sparkles,
  spray: SprayCan,
  star: Star,
  stethoscope: Stethoscope,
  sun: Sun,
  tag: Tag,
  target: Target,
  timer: Timer,
  trees: Trees,
  truck: Truck,
  user: UserRound,
  users: Users,
  food: UtensilsCrossed,
  video: Video,
  wallet: Wallet,
  wheat: Wheat,
  wifi: Wifi,
  wine: Wine,
  wrench: Wrench,
  zap: Zap,
};
export function Icon({
  name,
  size = 22,
  fallback = "sparkles",
  strokeWidth = 1.75,
}: {
  name?: string;
  size?: number;
  fallback?: string;
  strokeWidth?: number;
}) {
  const C = ICONS[name || ""] || ICONS[fallback] || Sparkles;
  return <C size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}

/* ───────────────────────── Utilidades ───────────────────────── */

function useInView<T extends Element>(once = true) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          if (once) io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return [ref, seen] as const;
}
const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Anima a parte numérica de textos como "+2.000", "4,9", "98%", "12 anos". */
export function Counter({ value, duration = 1400 }: { value: string; duration?: number }) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const m = String(value).match(/^(\D*?)(\d[\d.]*(?:,\d+)?)(.*)$/);
  const [shown, setShown] = useState(m ? `${m[1]}0${m[3]}` : value);
  useEffect(() => {
    if (!m || !seen) return;
    const raw = m[2];
    const decimals = raw.includes(",") ? raw.split(",")[1].length : 0;
    const grouped = /\d\.\d{3}/.test(raw);
    const target = Number(raw.replace(/\./g, "").replace(",", "."));
    const fmt = (n: number) =>
      n.toLocaleString("pt-BR", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: grouped,
      });
    if (reduceMotion() || !Number.isFinite(target)) {
      setShown(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(`${m[1]}${fmt(target * eased)}${m[3]}`);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setShown(value);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, value]);
  return <span ref={ref}>{m ? shown : value}</span>;
}
export function Stars({ value = 5 }: { value?: number }) {
  return (
    <span className="stars" aria-label={`${value} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={15} className={n <= Math.round(value) ? "on" : ""} />
      ))}
    </span>
  );
}
/** Fundo decorativo animado (aurora + grade + grão). Puramente visual. */
export function Aurora({
  grid = true,
  className = "",
}: {
  grid?: boolean;
  className?: string;
}) {
  return (
    <div className={`aurora ${className}`} aria-hidden="true">
      <i className="blob b1" />
      <i className="blob b2" />
      <i className="blob b3" />
      {grid && <i className="grid" />}
      <i className="grain" />
    </div>
  );
}

/* ───────────────────────── Estrutura ───────────────────────── */

export function Announcement({ text, onClick }: { text?: string; onClick?: () => void }) {
  if (!text) return null;
  return (
    <div className="announcement">
      <Sparkles size={14} />
      <span>{text}</span>
      {onClick && (
        <button onClick={onClick}>
          Saiba mais <ArrowRight size={13} />
        </button>
      )}
    </div>
  );
}
export function Section({
  id,
  eyebrow,
  title,
  description,
  align = "left",
  tone,
  action,
  children,
  className = "",
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  align?: "left" | "center";
  /** alt = fundo levemente diferente · dark = bloco escuro invertido · accent = bloco na cor da marca */
  tone?: "alt" | "dark" | "accent";
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`section ${tone ? `tone-${tone}` : ""} ${className}`}>
      <div className="section-inner">
        {title && (
          <div className={`section-head ${align}`} data-reveal>
            <div>
              {eyebrow && <span className="eyebrow">{eyebrow}</span>}
              <h2>
                <Rich text={title} />
              </h2>
              {description && <p>{description}</p>}
            </div>
            {action}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/* ───────────────────────── Heróis ───────────────────────── */

type HeroProps = {
  config: TemplateConfig;
  onCta: () => void;
  onSecondary?: () => void;
  /** Cartões flutuantes (normalmente list(config,"highlights")). */
  chips?: Entity[];
  image?: string;
  /** Conteúdo extra abaixo dos botões (busca, widget, etc.). */
  children?: React.ReactNode;
  /** Substitui a mídia do lado direito/abaixo (widget, mockup). */
  media?: React.ReactNode;
};
export function HeroBadge({ config }: { config: TemplateConfig }) {
  const c = config.content;
  if (c.badge)
    return (
      <span className="pill hero-enter">
        <span className="pill-tag">{c.badgeTag || "Novo"}</span>
        {c.badge}
      </span>
    );
  if (c.eyebrow) return <span className="eyebrow hero-enter">{c.eyebrow}</span>;
  return null;
}
function HeroActions({ config, onCta, onSecondary }: HeroProps) {
  const c = config.content;
  return (
    <div className="hero-actions hero-enter hero-delay">
      <Button size="lg" onClick={onCta}>
        {c.cta || "Começar agora"}
        <ArrowRight size={18} />
      </Button>
      {c.ctaSecondary && (
        <Button size="lg" variant="secondary" onClick={onSecondary || onCta}>
          {c.ctaSecondary}
        </Button>
      )}
    </div>
  );
}
/** Linha de prova social: estrelas + avatares + texto (content.rating / content.trust). */
export function HeroTrust({ config }: { config: TemplateConfig }) {
  const c = config.content;
  if (!c.trust && !c.rating) return null;
  const names = (config.collections.testimonials || [])
    .map((t) => t.person || t.title)
    .filter(Boolean)
    .slice(0, 4) as string[];
  return (
    <div className="hero-trust hero-enter hero-delay-2">
      {names.length > 0 && <AvatarStack names={names} size={32} />}
      <div>
        {c.rating && (
          <span className="inline-rating">
            <Stars value={Number(c.rating.replace(",", ".")) || 5} />
            <b>{c.rating}</b>
          </span>
        )}
        {c.trust && <small>{c.trust}</small>}
      </div>
    </div>
  );
}
export function FloatChip({ item, className = "" }: { item: Entity; className?: string }) {
  return (
    <div className={`float-chip glass ${className}`}>
      <span className="chip-icon">
        <Icon name={item.icon} size={18} />
      </span>
      <span>
        <b>{item.title}</b>
        {item.description && <small>{item.description}</small>}
      </span>
    </div>
  );
}
/** Herói centralizado com aurora animada e mídia em moldura abaixo. */
export function HeroCentered(p: HeroProps) {
  const c = p.config.content;
  return (
    <section className="hero hero-centered">
      <Aurora />
      <div className="hero-inner">
        <HeroBadge config={p.config} />
        <h1 className="display hero-enter">
          <Rich text={c.headline} />
        </h1>
        {c.description && <p className="lead hero-enter hero-delay">{c.description}</p>}
        <HeroActions {...p} />
        {p.children}
        <HeroTrust config={p.config} />
      </div>
      {(p.media || p.image || c.heroImage) && (
        <div className="hero-stage hero-enter hero-delay-2">
          <div className="stage-frame">
            {p.media || (
              <Photo
                name={p.image || c.heroImage}
                alt={c.heroAlt || plain(c.headline)}
                loading="eager"
              />
            )}
          </div>
          {p.chips?.slice(0, 2).map((ch, i) => (
            <FloatChip key={ch.id} item={ch} className={`chip-${i + 1}`} />
          ))}
        </div>
      )}
    </section>
  );
}
/** Herói dividido: texto + imagem com cartões de vidro flutuando. */
export function HeroSplit(p: HeroProps) {
  const c = p.config.content;
  return (
    <section className="hero hero-split">
      <Aurora grid={false} className="soft" />
      <div className="hero-copy-col">
        <HeroBadge config={p.config} />
        <h1 className="display hero-enter">
          <Rich text={c.headline} />
        </h1>
        {c.description && <p className="lead hero-enter hero-delay">{c.description}</p>}
        <HeroActions {...p} />
        {p.children}
        <HeroTrust config={p.config} />
      </div>
      <div className="hero-visual hero-enter hero-delay">
        {p.media || (
          <div className="visual-frame">
            <Photo
              name={p.image || c.heroImage}
              alt={c.heroAlt || plain(c.headline)}
              loading="eager"
            />
          </div>
        )}
        {p.chips?.slice(0, 3).map((ch, i) => (
          <FloatChip key={ch.id} item={ch} className={`chip-${i + 1}`} />
        ))}
      </div>
    </section>
  );
}
/** Herói em tela cheia sobre foto, com véu escuro e texto claro. */
export function HeroFull(p: HeroProps) {
  const c = p.config.content;
  return (
    <section className="hero hero-full">
      <div className="hero-bg">
        <Photo
          name={p.image || c.heroImage}
          alt={c.heroAlt || plain(c.headline)}
          loading="eager"
        />
        <i className="veil" />
        <i className="grain" />
      </div>
      <div className="hero-full-inner">
        <div className="hero-full-copy">
          <HeroBadge config={p.config} />
          <h1 className="display hero-enter">
            <Rich text={c.headline} />
          </h1>
          {c.description && <p className="lead hero-enter hero-delay">{c.description}</p>}
          <HeroActions {...p} />
          {p.children}
        </div>
        {p.chips && p.chips.length > 0 && (
          <div className="hero-full-chips hero-enter hero-delay-2">
            {p.chips.slice(0, 3).map((ch) => (
              <FloatChip key={ch.id} item={ch} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
/** Herói editorial: tipografia gigante + faixa de imagem panorâmica. */
export function HeroEditorial(p: HeroProps) {
  const c = p.config.content;
  return (
    <section className="hero hero-editorial">
      <div className="editorial-top">
        <HeroBadge config={p.config} />
        <h1 className="display mega hero-enter">
          <Rich text={c.headline} />
        </h1>
      </div>
      <div className="editorial-row">
        <div className="editorial-copy">
          {c.description && <p className="lead hero-enter hero-delay">{c.description}</p>}
          <HeroActions {...p} />
          {p.children}
          <HeroTrust config={p.config} />
        </div>
        <div className="editorial-media hero-enter hero-delay">
          {p.media || (
            <Photo
              name={p.image || c.heroImage}
              alt={c.heroAlt || plain(c.headline)}
              loading="eager"
            />
          )}
          {p.chips?.slice(0, 1).map((ch) => (
            <FloatChip key={ch.id} item={ch} className="chip-1" />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Faixas ───────────────────────── */

export function Marquee({
  items,
  speed = 38,
  icon = "sparkle",
}: {
  items: string[];
  speed?: number;
  icon?: string;
}) {
  if (!items.length) return null;
  const row = [...items, ...items];
  return (
    <div className="marquee" style={{ "--speed": `${speed}s` } as React.CSSProperties}>
      <div className="marquee-track">
        {row.map((t, i) => (
          <span key={i} aria-hidden={i >= items.length}>
            <Icon name={icon} size={16} />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
export function StatsBand({ items }: { items: Entity[] }) {
  return (
    <div className="stats-band" data-reveal>
      {items.map((s) => (
        <div key={s.id} className="stat-cell">
          <strong>
            <Counter value={s.title} />
          </strong>
          <span>{s.description}</span>
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── Conteúdo ───────────────────────── */

export function FeatureGrid({
  items,
  variant = "cards",
}: {
  items: Entity[];
  /** cards = 3 colunas · bento = grade assimétrica · list = linhas com ícone */
  variant?: "cards" | "bento" | "list";
}) {
  return (
    <div className={`feature-grid ${variant}`}>
      {items.map((f, i) => (
        <article
          className={`feature spot ${variant === "bento" && i === 0 ? "feature-lg" : ""}`}
          key={f.id}
          data-reveal
          style={{ "--i": i } as React.CSSProperties}
        >
          {variant === "bento" && i === 0 && f.image && (
            <Photo name={f.image} alt={f.title} className="feature-photo" />
          )}
          <span className="feature-icon">
            <Icon name={f.icon} size={22} />
          </span>
          <div>
            {f.tag && <span className="eyebrow">{f.tag}</span>}
            <h3>{f.title}</h3>
            {f.description && <p>{f.description}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}
/** Cartões de serviço/produto com preço, duração e inclusos. */
export function ServiceCards({
  items,
  onPick,
  cta = "Quero este",
  showImage = false,
}: {
  items: Entity[];
  onPick?: (item: Entity) => void;
  cta?: string;
  showImage?: boolean;
}) {
  return (
    <div className="service-grid">
      {items.map((s, i) => (
        <article
          className={`service-card spot ${s.tag ? "has-tag" : ""}`}
          key={s.id}
          data-reveal
          style={{ "--i": i } as React.CSSProperties}
        >
          {showImage && s.image && (
            <div className="service-media">
              <Photo name={s.image} alt={s.title} />
            </div>
          )}
          <div className="service-top">
            <span className="feature-icon">
              <Icon name={s.icon} size={20} />
            </span>
            {s.tag && <span className="badge accent">{s.tag}</span>}
          </div>
          <h3>{s.title}</h3>
          {s.description && <p>{s.description}</p>}
          {s.items && (
            <ul className="check-list">
              {s.items.map((x) => (
                <li key={x}>
                  <Check size={15} />
                  {x}
                </li>
              ))}
            </ul>
          )}
          <div className="service-foot">
            <div>
              {s.price !== undefined ? (
                <b className="price">
                  {s.subtitle && <small>{s.subtitle} </small>}
                  {s.price ? money(s.price) : "Grátis"}
                </b>
              ) : (
                s.subtitle && <b>{s.subtitle}</b>
              )}
              {s.duration && <small>{s.duration}</small>}
            </div>
            {onPick && (
              <button className="round-cta" aria-label={`${cta}: ${s.title}`} onClick={() => onPick(s)}>
                <ArrowUpRight size={18} />
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
/** Cardápio/tabela de preços em linhas pontilhadas (restaurante, café, padaria). */
export function PriceList({
  items,
  onPick,
}: {
  items: Entity[];
  onPick?: (item: Entity) => void;
}) {
  return (
    <div className="price-list">
      {items.map((m) => (
        <div className="price-row" key={m.id} data-reveal>
          {m.image && <Photo name={m.image} alt={m.title} className="price-thumb" />}
          <div className="price-main">
            <div className="price-line">
              <h3>
                {m.title}
                {m.tag && <span className="badge accent">{m.tag}</span>}
              </h3>
              <i />
              <b>{m.price !== undefined ? money(m.price) : m.subtitle}</b>
            </div>
            {m.description && <p>{m.description}</p>}
          </div>
          {onPick && (
            <button className="round-cta sm" aria-label={`Adicionar ${m.title}`} onClick={() => onPick(m)}>
              <ArrowUpRight size={16} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
export function Steps({ items }: { items: Entity[] }) {
  return (
    <ol className="steps">
      {items.map((s, i) => (
        <li key={s.id} data-reveal style={{ "--i": i } as React.CSSProperties}>
          <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h3>{s.title}</h3>
            {s.description && <p>{s.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
/** Bloco imagem + texto com checklist (história, diferenciais, sobre). */
export function Showcase({
  image,
  alt,
  eyebrow,
  title,
  text,
  items,
  cta,
  onCta,
  reverse = false,
  stat,
}: {
  image?: string;
  alt?: string;
  eyebrow?: string;
  title: string;
  text?: string;
  items?: string[];
  cta?: string;
  onCta?: () => void;
  reverse?: boolean;
  stat?: { value: string; label: string };
}) {
  return (
    <div className={`showcase ${reverse ? "reverse" : ""}`}>
      <div className="showcase-media" data-reveal>
        {image ? <Photo name={image} alt={alt || plain(title)} /> : <Aurora grid={false} className="soft" />}
        {stat && (
          <div className="showcase-stat glass">
            <strong>
              <Counter value={stat.value} />
            </strong>
            <span>{stat.label}</span>
          </div>
        )}
      </div>
      <div className="showcase-copy" data-reveal>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>
          <Rich text={title} />
        </h2>
        {text && <p>{text}</p>}
        {items && items.length > 0 && (
          <ul className="check-list lg">
            {items.map((x) => (
              <li key={x}>
                <Check size={16} />
                {x}
              </li>
            ))}
          </ul>
        )}
        {cta && onCta && (
          <Button variant="secondary" onClick={onCta}>
            {cta}
            <ArrowRight size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}
export function Gallery({
  items,
  variant = "masonry",
}: {
  items: Entity[];
  variant?: "masonry" | "strip";
}) {
  return (
    <div className={`gallery ${variant}`}>
      {items.map((g, i) => (
        <figure key={g.id} data-reveal style={{ "--i": i } as React.CSSProperties}>
          <Photo name={g.image || ""} alt={g.title} />
          <figcaption>
            <b>{g.title}</b>
            {g.description && <small>{g.description}</small>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
export function Testimonials({ items }: { items: Entity[] }) {
  return (
    <div className="testimonials">
      {items.map((t, i) => (
        <figure key={t.id} className="testimonial spot" data-reveal style={{ "--i": i } as React.CSSProperties}>
          <Quote size={26} className="quote-mark" />
          <Stars value={t.rating ?? 5} />
          <blockquote>{t.description}</blockquote>
          <figcaption>
            <AvatarStack names={[t.person || t.title]} size={38} />
            <span>
              <b>{t.person || t.title}</b>
              {t.role && <small>{t.role}</small>}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
/** Planos com destaque automático no item com tag. */
export function Pricing({
  items,
  onPick,
  cta = "Escolher plano",
}: {
  items: Entity[];
  onPick: (item: Entity) => void;
  cta?: string;
}) {
  return (
    <div className="pricing">
      {items.map((p, i) => (
        <article
          key={p.id}
          className={`plan spot ${p.tag ? "featured" : ""}`}
          data-reveal
          style={{ "--i": i } as React.CSSProperties}
        >
          {p.tag && <span className="plan-ribbon">{p.tag}</span>}
          <h3>{p.title}</h3>
          {p.description && <p>{p.description}</p>}
          <div className="plan-price">
            <strong>{p.price ? money(p.price) : p.price === 0 ? "Grátis" : p.subtitle}</strong>
            {p.price !== undefined && p.subtitle && <small>{p.subtitle}</small>}
          </div>
          <Button variant={p.tag ? "primary" : "secondary"} className="full" onClick={() => onPick(p)}>
            {cta}
          </Button>
          {p.items && (
            <ul className="check-list">
              {p.items.map((x) => (
                <li key={x}>
                  <Check size={15} />
                  {x}
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  );
}
export function Team({ items }: { items: Entity[] }) {
  return (
    <div className="team">
      {items.map((m, i) => (
        <article key={m.id} className="member" data-reveal style={{ "--i": i } as React.CSSProperties}>
          <div className="member-photo">
            {m.image ? (
              <Photo name={m.image} alt={m.person || m.title} />
            ) : (
              <span className="member-initials">
                {(m.person || m.title)
                  .split(" ")
                  .slice(0, 2)
                  .map((x) => x[0])
                  .join("")}
              </span>
            )}
          </div>
          <b>{m.person || m.title}</b>
          <small>{m.role || m.description}</small>
        </article>
      ))}
    </div>
  );
}
export function CTABand({
  title,
  text,
  cta,
  onCta,
  secondary,
  onSecondary,
}: {
  title: string;
  text?: string;
  cta: string;
  onCta: () => void;
  secondary?: string;
  onSecondary?: () => void;
}) {
  return (
    <section className="cta-band" data-reveal>
      <Aurora grid />
      <div className="cta-inner">
        <h2>
          <Rich text={title} />
        </h2>
        {text && <p>{text}</p>}
        <div className="hero-actions">
          <Button size="lg" onClick={onCta}>
            {cta}
            <ArrowRight size={18} />
          </Button>
          {secondary && (
            <Button size="lg" variant="glass" onClick={onSecondary || onCta}>
              {secondary}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
/** Informações de contato em cartões (endereço, telefone, e-mail, horário). */
export function ContactCards({ config }: { config: TemplateConfig }) {
  const c = config.content;
  const rows = [
    { icon: "pin", k: "Endereço", v: c.address },
    { icon: "phone", k: "Telefone / WhatsApp", v: c.phone },
    { icon: "chat", k: "E-mail", v: c.email },
    { icon: "clock", k: "Horário", v: c.hours },
  ].filter((r) => r.v);
  if (!rows.length) return null;
  return (
    <div className="contact-cards">
      {rows.map((r) => (
        <div className="contact-card" key={r.k} data-reveal>
          <span className="feature-icon">
            <Icon name={r.icon} size={19} />
          </span>
          <span>
            <small>{r.k}</small>
            <b>{r.v}</b>
          </span>
        </div>
      ))}
    </div>
  );
}
/**
 * Botão flutuante de contato. Com content.whatsapp (só números, com DDI)
 * abre o WhatsApp; sem ele, chama onClick (ex.: abrir o formulário).
 */
export function FloatingCTA({
  config,
  onClick,
  label,
}: {
  config: TemplateConfig;
  onClick: () => void;
  label?: string;
}) {
  const digits = (config.content.whatsapp || "").replace(/\D/g, "");
  const text = label || config.content.floatingCta || "Fale com a gente";
  const inner = (
    <>
      <MessageCircle size={22} />
      <span>{text}</span>
    </>
  );
  return digits ? (
    <a
      className="floating-cta"
      href={`https://wa.me/${digits}?text=${encodeURIComponent(config.content.whatsappText || `Olá! Vim pelo site da ${config.branding.name}.`)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={text}
    >
      {inner}
    </a>
  ) : (
    <button className="floating-cta" onClick={onClick} aria-label={text}>
      {inner}
    </button>
  );
}
