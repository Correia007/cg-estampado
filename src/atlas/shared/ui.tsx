// @ts-nocheck
import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  CheckCircle2,
  ChevronsUpDown,
  CornerDownLeft,
  LayoutDashboard,
  Menu,
  Pause,
  Play,
  Plus,
  Search as SearchIcon,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";
import type { TemplateConfig, NavItem, CSSVars } from "../types";
import { asset } from "../types";

/* ───────────────────────── Tema ───────────────────────── */

function hexToHsl(hex: string): [number, number, number] | null {
  const m = hex.trim().replace("#", "");
  const full =
    m.length === 3 || m.length === 4
      ? m
          .slice(0, 3)
          .split("")
          .map((c) => c + c)
          .join("")
      : m.slice(0, 6);
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  const r = parseInt(full.slice(0, 2), 16) / 255,
    g = parseInt(full.slice(2, 4), 16) / 255,
    b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min,
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}
/** Deriva uma segunda cor harmônica (para degradês) a partir do accent. */
export function deriveAccent2(accent: string) {
  const hsl = hexToHsl(accent);
  if (!hsl) return accent;
  const [h, s, l] = hsl;
  return `hsl(${Math.round((h + 38) % 360)} ${Math.round(Math.min(96, s + 6))}% ${Math.round(Math.min(68, Math.max(46, l + 6)))}%)`;
}

/* ───────────────────────── Raiz ───────────────────────── */

const ToastContext = createContext<(text: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);
export function TemplateRoot({
  config,
  children,
}: {
  config: TemplateConfig;
  children: React.ReactNode;
}) {
  const [toast, setToast] = useState(""),
    [paused, setPaused] = useState(false);
  const [toastTarget, setToastTarget] = useState<HTMLDialogElement | null>(
    null,
  );
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("revealed");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    );
    el.querySelectorAll("[data-reveal]").forEach((e) => observer.observe(e));
    // Itens filtrados montam depois do primeiro render.
    const mutations = new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches("[data-reveal]")) observer.observe(node);
          node
            .querySelectorAll("[data-reveal]")
            .forEach((e) => observer.observe(e));
        }
    });
    mutations.observe(el, { childList: true, subtree: true });
    // Holofote que segue o cursor em cartões .spot
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.(
        ".spot",
      ) as HTMLElement | null;
      if (!card) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      el.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [config.templateId]);
  useEffect(() => {
    // Diálogos nativos ficam na top layer: o aviso precisa ficar dentro deles.
    setToastTarget(
      toast
        ? root.current?.querySelector<HTMLDialogElement>("dialog[open]") ||
            null
        : null,
    );
  }, [toast]);
  const notify = (message: string) => {
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(""), 5200);
  };
  const t = config.theme;
  const font = t.font || (t.serif ? "editorial" : "modern");
  const vars: CSSVars = {
    "--bg": t.background,
    "--surface": t.surface,
    "--ink": t.text,
    "--muted": t.muted,
    "--line": t.line,
    "--accent": t.accent,
    "--on-accent": t.accentText,
    "--accent-2": t.accent2 || deriveAccent2(t.accent),
    "--radius": `${t.radius ?? 16}px`,
  };
  const feedback = (
    <div
      className={`toast ${toast ? "visible" : ""}`}
      role="status"
      aria-live="polite"
    >
      <CheckCircle2 size={18} />
      {toast}
    </div>
  );
  return (
    <ToastContext.Provider value={notify}>
      <div
        ref={root}
        className={`template-root ${t.mode} font-${font} tpl-${config.templateId} ${paused ? "motion-paused" : ""}`}
        style={vars}
      >
        <a className="skip-link" href="#main">
          Pular para o conteúdo
        </a>
        {children}
        <button
          className="motion-toggle"
          aria-label={paused ? "Ativar animações" : "Pausar animações"}
          title={paused ? "Ativar animações" : "Pausar animações"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={13} /> : <Pause size={13} />}
        </button>
        {toastTarget ? createPortal(feedback, toastTarget) : feedback}
      </div>
    </ToastContext.Provider>
  );
}

/* ───────────────────────── Texto rico ───────────────────────── */

/**
 * Texto de config com marcação leve:
 * *palavra* → destaque em degradê · _palavra_ → itálico display · \n → quebra.
 */
export function Rich({ text = "" }: { text?: string }) {
  // Quebras (\n) valem também dentro de um destaque: "*linha 1\nlinha 2*".
  const lines = (s: string) =>
    s.split("\n").map((l, i) => (
      <React.Fragment key={i}>
        {i > 0 && <br />}
        {l}
      </React.Fragment>
    ));
  return (
    <>
      {String(text)
        .split(/(\*[^*]+\*|_[^_\n]+_)/g)
        .map((part, j) =>
          /^\*[^*]+\*$/.test(part) ? (
            <em className="hl" key={j}>
              {lines(part.slice(1, -1))}
            </em>
          ) : /^_[^_\n]+_$/.test(part) ? (
            <i className="alt" key={j}>
              {part.slice(1, -1)}
            </i>
          ) : (
            <React.Fragment key={j}>{lines(part)}</React.Fragment>
          ),
        )}
    </>
  );
}
/** Remove a marcação de Rich (para alt, title, aria). */
export const plain = (text = "") => text.replace(/[*_]/g, "").replace(/\n/g, " ");

/* ───────────────────────── Básicos ───────────────────────── */

export function Brand({
  config,
  small = false,
}: {
  config: TemplateConfig;
  small?: boolean;
}) {
  const logo = config.content.logo;
  return (
    <div className={`brand ${small ? "small" : ""}`}>
      {logo ? (
        <img className="brand-logo" src={asset(logo)} alt="" />
      ) : (
        <span className="brand-mark" aria-hidden="true">
          {(config.branding.shortName || config.branding.name).slice(0, 2)}
        </span>
      )}
      <span className="brand-name">{config.branding.name}</span>
    </div>
  );
}
export function Button({
  children,
  variant = "primary",
  size,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "glass";
  size?: "sm" | "lg";
}) {
  return (
    <button
      className={`btn ${variant} ${size || ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
export function IconButton({
  label,
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      className={`icon-button ${className}`}
      aria-label={label}
      title={label}
      {...props}
    >
      {children}
    </button>
  );
}
export const Badge = ({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: string;
}) => <span className={`badge ${tone}`}>{children}</span>;
export const statusTone = (value = "") =>
  /ativo|confirmad|publicad|conclu|resolvid|ganho|pago|dispon|saud|aprovad|entregue|em dia|online/i.test(
    value,
  )
    ? "success"
    : /pendente|aten|baixo|proposta|aguardando|andamento|rascunho|agendad|em rota|revis|convidad|na recep/i.test(
          value,
        )
      ? "warning"
      : /cancelad|inativ|cr[ií]tic|atrasad|recusad|vencid|esgotad|suspens|bloquead|falh/i.test(value)
        ? "danger"
        : "neutral";
export function Status({ value = "" }: { value?: string }) {
  return (
    <span className={`badge dot ${statusTone(value)}`}>
      <i />
      {value}
    </span>
  );
}
const AVATAR_HUES = [12, 32, 160, 200, 228, 262, 290, 336];
export function Avatar({
  name = "Pessoa",
  size = 34,
  image,
}: {
  name?: string;
  size?: number;
  image?: string;
}) {
  const hue =
    AVATAR_HUES[
      [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_HUES.length
    ];
  return (
    <span
      className="avatar"
      style={
        {
          width: size,
          height: size,
          fontSize: Math.max(10, size * 0.36),
          "--av": hue,
        } as CSSVars
      }
      aria-label={name}
      role="img"
    >
      {image ? (
        <img src={asset(image)} alt="" />
      ) : (
        name
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((x) => x[0])
          .join("")
          .toUpperCase()
      )}
    </span>
  );
}
export function AvatarStack({
  names,
  size = 30,
  more,
}: {
  names: string[];
  size?: number;
  more?: string;
}) {
  return (
    <span className="avatar-stack">
      {names.map((n) => (
        <Avatar key={n} name={n} size={size} />
      ))}
      {more && <span className="avatar-more">{more}</span>}
    </span>
  );
}
export function Search({
  value,
  onChange,
  placeholder = "Buscar…",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="search">
      <SearchIcon size={16} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </label>
  );
}
export function Tabs({
  items,
  value,
  onChange,
}: {
  items: (string | { id: string; label: string })[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="tabs" role="group" aria-label="Filtros">
      {items.map((item) => {
        const id = typeof item === "string" ? item : item.id,
          label = typeof item === "string" ? item : item.label;
        return (
          <button
            key={id}
            className={value === id ? "active" : ""}
            aria-pressed={value === id}
            onClick={() => onChange(id)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────────────────── App (painéis) ───────────────────────── */

function CommandPalette({
  open,
  onClose,
  nav,
  onNav,
}: {
  open: boolean;
  onClose: () => void;
  nav: NavItem[];
  onNav: (v: string) => void;
}) {
  const [q, setQ] = useState(""),
    [i, setI] = useState(0);
  const items = nav.filter((n) =>
    n.label.toLowerCase().includes(q.toLowerCase()),
  );
  useEffect(() => {
    if (open) {
      setQ("");
      setI(0);
    }
  }, [open]);
  return (
    <Modal open={open} onClose={onClose} title="Ir para…" className="palette">
      <div className="palette-input">
        <SearchIcon size={17} />
        <input
          autoFocus
          value={q}
          placeholder="Digite para buscar uma área"
          aria-label="Buscar área"
          onChange={(e) => {
            setQ(e.target.value);
            setI(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown")
              setI((v) => Math.min(items.length - 1, v + 1));
            if (e.key === "ArrowUp") setI((v) => Math.max(0, v - 1));
            if (e.key === "Enter" && items[i]) {
              onNav(items[i].id);
              onClose();
            }
          }}
        />
      </div>
      <div className="palette-list" role="listbox">
        {items.map((n, k) => (
          <button
            key={n.id}
            role="option"
            aria-selected={k === i}
            className={k === i ? "active" : ""}
            onMouseEnter={() => setI(k)}
            onClick={() => {
              onNav(n.id);
              onClose();
            }}
          >
            {n.icon}
            <span>{n.label}</span>
            {k === i && <CornerDownLeft size={14} />}
          </button>
        ))}
        {!items.length && <p className="muted">Nada encontrado.</p>}
      </div>
    </Modal>
  );
}
export function AppFrame({
  config,
  nav,
  active,
  onNav,
  children,
  actions,
  title,
}: {
  config: TemplateConfig;
  nav: NavItem[];
  active: string;
  onNav: (v: string) => void;
  children: React.ReactNode;
  actions?: React.ReactNode;
  title?: string;
}) {
  const [open, setOpen] = useState(false),
    [notifications, setNotifications] = useState(false),
    [palette, setPalette] = useState(false);
  const user = config.content.userName || "Marina Costa";
  const userRole = config.content.userRole || "Administradora";
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <Brand config={config} small />
          <IconButton
            label="Fechar menu"
            className="mobile-only"
            onClick={() => setOpen(false)}
          >
            <X size={18} />
          </IconButton>
        </div>
        <button className="workspace" type="button">
          <span className="workspace-icon">{config.branding.shortName}</span>
          <span>
            {config.content.workspace || config.branding.name}
            <small>{config.content.plan || "Sistema Online · Produção"}</small>
          </span>
          <ChevronsUpDown size={15} />
        </button>
        <button
          className="sidebar-search"
          type="button"
          onClick={() => setPalette(true)}
        >
          <SearchIcon size={15} />
          <span>Buscar</span>
          <kbd>⌘K</kbd>
        </button>
        <div className="sidebar-label">
          {config.content.navLabel || "Espaço de trabalho"}
        </div>
        <nav aria-label="Navegação principal">
          {nav.map((n) => (
            <button
              key={n.id}
              aria-current={active === n.id ? "page" : undefined}
              className={`nav-item ${active === n.id ? "active" : ""}`}
              onClick={() => {
                onNav(n.id);
                setOpen(false);
              }}
            >
              {n.icon}
              <span>{n.label}</span>
              {n.count !== undefined && <small>{n.count}</small>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-card">
            <Sparkles size={16} />
            <b>{config.content.sidebarTitle || "Sistema Sincronizado"}</b>
            <small>
              {config.content.sidebarText ||
                "Seus registros ficam salvos automaticamente."}
            </small>
            <button
              type="button"
              className="btn ghost sm"
              style={{ marginTop: 8, width: "100%", fontSize: 11 }}
              onClick={() => {
                try {
                  const k = `lov3_atlas_cleared_${config.templateId}`;
                  const isCleared = localStorage.getItem(k) === "1";
                  Object.keys(localStorage)
                    .filter((x) => x.startsWith(`lov3_atlas_${config.templateId}_`))
                    .forEach((x) => localStorage.removeItem(x));
                  if (isCleared) localStorage.removeItem(k);
                  else localStorage.setItem(k, "1");
                  window.location.reload();
                } catch {}
              }}
            >
              {typeof localStorage !== "undefined" &&
              localStorage.getItem(`lov3_atlas_cleared_${config.templateId}`) === "1"
                ? "Restaurar exemplos iniciais"
                : "Zerar dados de exemplo"}
            </button>
          </div>
          <div className="profile">
            <Avatar name={user} size={34} />
            <div>
              {user}
              <small>{userRole}</small>
            </div>
          </div>
        </div>
      </aside>
      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Fechar navegação"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="app-area">
        <header className="app-topbar">
          <div className="inline">
            <IconButton
              label="Abrir menu"
              className="menu-toggle"
              onClick={() => setOpen(true)}
            >
              <Menu size={19} />
            </IconButton>
            <span className="crumb">
              {config.branding.shortName} <span>/</span>{" "}
              <b>{title || nav.find((n) => n.id === active)?.label}</b>
            </span>
          </div>
          <div className="inline topbar-actions">
            {actions}
            <IconButton
              label="Notificações"
              className="bell"
              onClick={() => setNotifications(true)}
            >
              <Bell size={18} />
            </IconButton>
            <Avatar name={user} size={32} />
          </div>
        </header>
        <main className="app-main" id="main">
          {children}
        </main>
      </div>
      <CommandPalette
        open={palette}
        onClose={() => setPalette(false)}
        nav={nav}
        onNav={onNav}
      />
      <Modal
        open={notifications}
        onClose={() => setNotifications(false)}
        title="Notificações"
      >
        <div className="empty">
          <span className="empty-icon">
            <CheckCircle2 size={26} />
          </span>
          <h3>Tudo em dia por aqui</h3>
          <p>As próximas atualizações da sua operação aparecerão aqui.</p>
        </div>
      </Modal>
    </div>
  );
}
export function PageHead({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>
          <Rich text={title} />
        </h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="head-actions">{children}</div>}
    </div>
  );
}
export function Sparkline({
  values,
  color,
  height = 36,
}: {
  values: number[];
  color?: string;
  height?: number;
}) {
  const id = useId().replaceAll(":", "");
  if (values.length < 2) return null;
  const min = Math.min(...values),
    max = Math.max(...values),
    span = max - min || 1;
  const pts = values.map(
    (v, i) =>
      [(i / (values.length - 1)) * 100, 4 + (1 - (v - min) / span) * 28] as const,
  );
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  return (
    <svg
      className="sparkline"
      viewBox="0 0 100 36"
      preserveAspectRatio="none"
      style={{ height }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color || "var(--accent)"} stopOpacity=".28" />
          <stop offset="1" stopColor={color || "var(--accent)"} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L100,36 L0,36 Z`} fill={`url(#${id})`} />
      <path
        d={d}
        fill="none"
        stroke={color || "var(--accent)"}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Stat({
  label,
  value,
  change,
  icon,
  accent = false,
  trend,
}: {
  label: string;
  value: string | number;
  change?: string;
  icon?: React.ReactNode;
  accent?: boolean;
  trend?: number[];
}) {
  const dir = change
    ? /^\s*[+▲↑]/.test(change)
      ? "up"
      : /^\s*[-−▼↓]/.test(change)
        ? "down"
        : ""
    : "";
  return (
    <article className={`stat spot ${accent ? "accent-stat" : ""}`}>
      <div className="stat-label">
        <span>{label}</span>
        {icon && <span className="stat-icon">{icon}</span>}
      </div>
      <strong>{value}</strong>
      {change && (
        <small className={`delta ${dir}`}>
          {dir === "up" && <ArrowUpRight size={13} />}
          {dir === "down" && <ArrowDownRight size={13} />}
          {change}
        </small>
      )}
      {trend && <Sparkline values={trend} />}
    </article>
  );
}
export function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <div className="panel-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Empty({
  title = "Nenhum resultado",
  text = "Tente outra busca ou adicione um novo item.",
  children,
}: {
  title?: string;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <SearchIcon size={24} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </div>
  );
}
export function Progress({ value, label }: { value: number; label?: string }) {
  return (
    <div className="progress-wrap">
      {label && (
        <div className="between">
          <span>{label}</span>
          <b>{Math.round(value)}%</b>
        </div>
      )}
      <div
        className="progress"
        role="progressbar"
        aria-label={label || "Progresso"}
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}
export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      const old = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        d.close();
        document.body.style.overflow = old;
      };
    } else d.close();
  }, [open]);
  return (
    <dialog
      className={`modal ${wide ? "wide" : ""} ${className}`}
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current!.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="modal-head">
        <h2 id={id}>{title}</h2>
        <IconButton label="Fechar" onClick={onClose}>
          <X size={18} />
        </IconButton>
      </div>
      <div className="modal-body">{open && children}</div>
    </dialog>
  );
}
export type Field = {
  name: string;
  label: string;
  type?:
    | "text"
    | "email"
    | "number"
    | "date"
    | "time"
    | "textarea"
    | "select"
    | "tel";
  options?: string[];
  value?: string | number;
  required?: boolean;
  min?: number;
  max?: number;
  placeholder?: string;
};
export function FormFields({ fields }: { fields: Field[] }) {
  return (
    <>
      {fields.map((f) => (
        <label className="field" key={f.name}>
          <span>
            {f.label}
            {f.required !== false && <small> *</small>}
          </span>
          {f.type === "textarea" ? (
            <textarea
              name={f.name}
              defaultValue={f.value}
              placeholder={f.placeholder}
              required={f.required !== false}
              rows={4}
            />
          ) : f.type === "select" ? (
            <select
              name={f.name}
              defaultValue={f.value}
              required={f.required !== false}
            >
              {f.options?.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : (
            <input
              name={f.name}
              type={f.type || "text"}
              defaultValue={f.value}
              min={f.min}
              max={f.max}
              step={f.type === "number" ? "any" : undefined}
              placeholder={f.placeholder}
              required={f.required !== false}
            />
          )}
        </label>
      ))}
    </>
  );
}
export function FormModal({
  open,
  onClose,
  title,
  fields,
  onSubmit,
  submit = "Salvar",
  description = "Dados sincronizados com segurança.",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  fields: Field[];
  onSubmit: (data: Record<string, string>) => void | boolean;
  submit?: string;
  description?: string;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      {description && <p className="muted form-intro">{description}</p>}
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(
            new FormData(e.currentTarget).entries(),
          ) as Record<string, string>;
          if (onSubmit(data) !== false) onClose();
        }}
      >
        <FormFields fields={fields} />
        <Button type="submit" className="full">
          {submit}
        </Button>
      </form>
    </Modal>
  );
}
export function ContactModal({
  config,
  open,
  onClose,
  title = "Vamos conversar",
  subject = "Novo projeto",
}: {
  config: TemplateConfig;
  open: boolean;
  onClose: () => void;
  title?: string;
  subject?: string;
}) {
  const toast = useToast();
  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={title}
      description={`Conte um pouco sobre o que você procura. Formulário demonstrativo de ${config.branding.name}; nenhum dado é enviado.`}
      fields={[
        { name: "name", label: "Seu nome" },
        { name: "email", label: "E-mail", type: "email" },
        { name: "phone", label: "WhatsApp", type: "tel", required: false },
        { name: "subject", label: "Interesse", value: subject },
        { name: "message", label: "Mensagem", type: "textarea", required: false },
      ]}
      submit="Enviar mensagem"
      onSubmit={(d) =>
        toast(`Obrigado, ${d.name}! Mensagem registrada com sucesso.`)
      }
    />
  );
}

/* ───────────────────────── Gráficos ───────────────────────── */

export function LineChart({
  values,
  labels,
  color,
  title = "Evolução no período",
  compare,
  format = (n: number) => n.toLocaleString("pt-BR"),
}: {
  values: number[];
  labels: string[];
  color?: string;
  title?: string;
  compare?: number[];
  format?: (n: number) => string;
}) {
  const id = useId().replaceAll(":", "");
  const [hover, setHover] = useState<number | null>(null);
  const all = [...values, ...(compare || [])];
  const min = Math.min(0, ...all);
  const range = (Math.max(...all, 1) - min) * 1.12;
  const W = 800,
    H = 260,
    L = 16,
    R = 784,
    T = 24,
    B = 216;
  const x = (i: number) => L + i * ((R - L) / Math.max(values.length - 1, 1));
  const y = (v: number) => B - ((v - min) / range) * (B - T);
  const path = (arr: number[]) =>
    arr
      .map((v, i) => {
        if (!i) return `M${x(i)},${y(v)}`;
        const px = x(i - 1),
          py = y(arr[i - 1]),
          cx = (px + x(i)) / 2;
        return `C${cx},${py} ${cx},${y(v)} ${x(i)},${y(v)}`;
      })
      .join(" ");
  const c = color || "var(--accent)";
  return (
    <div className="chart" onMouseLeave={() => setHover(null)}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${title}. ${values.map((v, i) => `${labels[i]}: ${format(v)}`).join("; ")}`}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor={c} stopOpacity=".3" />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((k) => (
          <line
            key={k}
            x1={L}
            x2={R}
            y1={T + (k * (B - T)) / 3}
            y2={T + (k * (B - T)) / 3}
            className="grid-line"
          />
        ))}
        {compare && (
          <path
            d={path(compare)}
            fill="none"
            className="compare-line"
            strokeWidth="2"
            strokeDasharray="5 6"
          />
        )}
        <path d={`${path(values)} L${R},${B} L${L},${B} Z`} fill={`url(#${id})`} />
        <path
          className="chart-line"
          d={path(values)}
          fill="none"
          stroke={c}
          strokeWidth="3"
          strokeLinecap="round"
        />
        {hover !== null && (
          <line
            x1={x(hover)}
            x2={x(hover)}
            y1={T - 8}
            y2={B}
            className="cursor-line"
          />
        )}
        {values.map((v, i) => (
          <g key={i}>
            <rect
              x={x(i) - (R - L) / Math.max(values.length - 1, 1) / 2}
              y={0}
              width={(R - L) / Math.max(values.length - 1, 1)}
              height={B}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
            />
            <circle
              cx={x(i)}
              cy={y(v)}
              r={hover === i ? 6 : 0}
              fill="var(--surface)"
              stroke={c}
              strokeWidth="3"
              className="chart-dot"
            />
            <text x={x(i)} y={H - 14} textAnchor="middle" className="axis">
              {labels[i]}
            </text>
          </g>
        ))}
      </svg>
      {hover !== null && (
        <div
          className="chart-tip"
          style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(values[hover]) / H) * 100}%` }}
        >
          <small>{labels[hover]}</small>
          <b>{format(values[hover])}</b>
          {compare && <small>Anterior: {format(compare[hover] ?? 0)}</small>}
        </div>
      )}
    </div>
  );
}
export function Bars({
  items,
  format = (n: number) => n.toLocaleString("pt-BR"),
}: {
  items: { label: string; value: number }[];
  format?: (n: number) => string;
}) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const top = items.reduce((a, b) => (b.value > a.value ? b : a), items[0]);
  return (
    <div className="bar-chart">
      {items.map((i) => (
        <div
          key={i.label}
          className={`bar-column ${i === top ? "top" : ""}`}
          title={`${i.label}: ${format(i.value)}`}
        >
          <span>{format(i.value)}</span>
          <i style={{ height: `${12 + (i.value / max) * 84}%` }} />
          <small>{i.label}</small>
        </div>
      ))}
    </div>
  );
}
export function Donut({
  items,
  center,
  caption,
}: {
  items: { label: string; value: number; color?: string }[];
  center?: string;
  caption?: string;
}) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const palette = [
    "var(--accent)",
    "var(--accent-2)",
    "color-mix(in oklab, var(--accent) 55%, var(--surface))",
    "color-mix(in oklab, var(--accent-2) 45%, var(--surface))",
    "color-mix(in oklab, var(--ink) 22%, var(--surface))",
  ];
  let acc = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 120 120" role="img" aria-label={items.map((i) => `${i.label}: ${Math.round((i.value / total) * 100)}%`).join("; ")}>
        <circle cx="60" cy="60" r="46" className="donut-track" />
        {items.map((it, k) => {
          const len = (it.value / total) * 289;
          const el = (
            <circle
              key={it.label}
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke={it.color || palette[k % palette.length]}
              strokeWidth="14"
              strokeDasharray={`${Math.max(len - 2, 0)} 289`}
              strokeDashoffset={-acc}
              transform="rotate(-90 60 60)"
              strokeLinecap="round"
            />
          );
          acc += len;
          return el;
        })}
        {center && (
          <text x="60" y="60" textAnchor="middle" className="donut-center">
            {center}
          </text>
        )}
        {caption && (
          <text x="60" y="76" textAnchor="middle" className="donut-caption">
            {caption}
          </text>
        )}
      </svg>
      <ul>
        {items.map((it, k) => (
          <li key={it.label}>
            <i style={{ background: it.color || palette[k % palette.length] }} />
            <span>{it.label}</span>
            <b>{Math.round((it.value / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────────────────── Arquivos ───────────────────────── */

export function downloadText(
  name: string,
  content: string,
  type = "text/plain;charset=utf-8",
) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function exportCSV(
  name: string,
  headers: string[],
  rows: (string | number | undefined)[][],
) {
  const esc = (s: string | number | undefined) => {
    let v = String(s ?? "");
    if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
    return '"' + v.replaceAll('"', '""') + '"';
  };
  downloadText(
    name,
    "﻿" + [headers, ...rows].map((r) => r.map(esc).join(";")).join("\r\n"),
    "text/csv;charset=utf-8",
  );
}

/* ───────────────────────── Site ───────────────────────── */

export function WebsiteNav({
  config,
  links,
  cta = "Vamos conversar",
  onAction,
  variant = "float",
}: {
  config: TemplateConfig;
  links: { label: string; href: string }[];
  cta?: string;
  onAction: () => void;
  /** float = pílula de vidro flutuante · bar = barra cheia · overlay = transparente sobre hero escuro */
  variant?: "float" | "bar" | "overlay";
}) {
  const [open, setOpen] = useState(false),
    [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={`web-header ${variant} ${scrolled ? "scrolled" : ""} ${open ? "menu-open" : ""}`}
    >
      <div className="web-header-inner">
        <a href="#main" className="brand-link" aria-label={`${config.branding.name}, início`}>
          <Brand config={config} />
        </a>
        <nav className={open ? "open" : ""} aria-label="Navegação">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <Button
            className="nav-cta"
            onClick={() => {
              setOpen(false);
              onAction();
            }}
          >
            {cta}
            <ArrowUpRight size={16} />
          </Button>
        </nav>
        <IconButton
          label={open ? "Fechar menu" : "Abrir menu"}
          className="nav-toggle"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </IconButton>
      </div>
    </header>
  );
}
export function Footer({
  config,
  onContact,
  links,
}: {
  config: TemplateConfig;
  onContact?: () => void;
  links?: { label: string; href: string }[];
}) {
  const c = config.content;
  const contact = [
    c.address && { k: "Endereço", v: c.address },
    c.phone && { k: "Telefone", v: c.phone },
    c.email && { k: "E-mail", v: c.email },
    c.hours && { k: "Horário", v: c.hours },
  ].filter(Boolean) as { k: string; v: string }[];
  return (
    <footer className="web-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Brand config={config} />
          <p>{c.footerText || config.branding.tagline}</p>
          {onContact && (
            <Button variant="secondary" onClick={onContact}>
              {c.footerCta || "Fale com a gente"}
              <ArrowUpRight size={16} />
            </Button>
          )}
        </div>
        {links && links.length > 0 && (
          <div className="footer-col">
            <b>Navegação</b>
            {links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        )}
        {contact.length > 0 && (
          <div className="footer-col">
            <b>Contato</b>
            {contact.map((x) => (
              <span key={x.k}>
                <small>{x.k}</small>
                {x.v}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="footer-word" aria-hidden="true">
        {config.branding.name}
      </div>
      <div className="footer-bottom">
        <small>
          © {new Date().getFullYear()} {config.branding.name}. Todos os direitos
          reservados.
        </small>
        <small>Todos os direitos reservados</small>
      </div>
    </footer>
  );
}
export function SectionHead({
  eyebrow,
  title,
  description,
  children,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div className={`section-head ${align}`} data-reveal>
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>
          <Rich text={title} />
        </h2>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}
export function Photo({
  name,
  alt,
  className = "",
  loading = "lazy",
}: {
  name: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
}) {
  const [failed, setFailed] = useState(false);
  const src = useMemo(() => (name ? asset(name) : ""), [name]);
  if (!src || failed)
    return (
      <span
        className={`photo photo-fallback ${className}`}
        role="img"
        aria-label={alt}
      />
    );
  return (
    <img
      src={src}
      alt={alt}
      className={`photo ${className}`}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
export function FAQ({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((x, i) => (
        <details key={i} data-reveal>
          <summary>
            <span>{x.q}</span>
            <i aria-hidden="true">
              <Plus size={18} />
            </i>
          </summary>
          <p>{x.a}</p>
        </details>
      ))}
    </div>
  );
}
export function SettingPanel({
  title = "Preferências do workspace",
}: {
  title?: string;
}) {
  const toast = useToast();
  const [email, setEmail] = useState(true),
    [digest, setDigest] = useState(false);
  return (
    <Panel title={title} subtitle="Ajuste a experiência desta sessão.">
      <form
        className="form-stack settings-form"
        onSubmit={(e) => {
          e.preventDefault();
          toast("Preferências atualizadas nesta sessão.");
        }}
      >
        <label className="field">
          <span>Nome do workspace</span>
          <input defaultValue="Workspace principal" required />
        </label>
        <label className="switch-row">
          <span>
            <b>Notificações de atividade</b>
            <small>Receber avisos dentro do painel</small>
          </span>
          <input
            type="checkbox"
            className="switch"
            checked={email}
            onChange={(e) => setEmail(e.target.checked)}
          />
        </label>
        <label className="switch-row">
          <span>
            <b>Resumo semanal</b>
            <small>Preferência salva nas configurações da conta</small>
          </span>
          <input
            type="checkbox"
            className="switch"
            checked={digest}
            onChange={(e) => setDigest(e.target.checked)}
          />
        </label>
        <Button type="submit">Salvar preferências</Button>
      </form>
    </Panel>
  );
}
export const commonNav = (
  primary: string,
  icon: React.ReactNode = <LayoutDashboard size={18} />,
): NavItem[] => [
  { id: "overview", label: primary, icon },
  { id: "settings", label: "Preferências", icon: <Settings size={18} /> },
];
