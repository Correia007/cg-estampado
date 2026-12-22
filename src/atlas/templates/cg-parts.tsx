// @ts-nocheck
/*
 * CG Estampas · peças reutilizáveis do site.
 * Todo texto vem de src/atlas/configs/ecommerce.json (config.content / config.collections),
 * então manter o catálogo = editar o JSON.
 */
import { useCallback, useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Camera as Instagram, MessageCircle, Sparkles } from "lucide-react";
import type { Entity, TemplateConfig } from "../types";
import { text } from "../types";
import { Button, Modal, Photo, Rich, useToast } from "../shared/ui";

/* ───────── WhatsApp ───────── */

/**
 * Número oficial da CG Estampas.
 * Preencha apenas dígitos, com DDI e DDD. Ex.: "5511999999999".
 * Enquanto estiver vazio, o site avisa e direciona para o Instagram oficial.
 */
export const WHATSAPP_NUMBER = "";

export const waMessage = (config: TemplateConfig, item?: string) => {
  const tpl = item
    ? text(config, "waMessageItem", "Olá! Conheci a CG Estampas pelo site e gostaria de solicitar um orçamento para {item}. Poderiam me passar mais informações?")
    : text(config, "waMessageDefault", "Olá! Conheci a CG Estampas pelo site e gostaria de solicitar um orçamento. Poderiam me passar mais informações?");
  return tpl.replace("{item}", item || "");
};

export const waDigits = (config: TemplateConfig) => String(config.content.whatsapp || WHATSAPP_NUMBER || "").replace(/\D/g, "");

/** Texto do canal ativo: sem número de WhatsApp, usa a variante "<chave>NoWa" (Instagram). */
export const channelText = (config: TemplateConfig, key: string, fallback: string) =>
  waDigits(config) ? text(config, key, fallback) : text(config, `${key}NoWa`, text(config, key, fallback));

/** Destino do pedido: WhatsApp com a peça na mensagem, ou o Instagram oficial enquanto não há número. */
export function contactTarget(config: TemplateConfig, item?: string) {
  const digits = waDigits(config);
  if (digits) return { channel: "whatsapp" as const, url: `https://wa.me/${digits}?text=${encodeURIComponent(waMessage(config, item))}`, notice: "" };
  const notice = item
    ? text(config, "waMissingItem", "Abrimos o nosso Instagram oficial. Envie uma mensagem dizendo que quer personalizar: {item}.").replace("{item}", item)
    : text(config, "waMissing", "Abrimos o nosso Instagram oficial. Envie uma mensagem contando o que você quer personalizar.");
  return { channel: "instagram" as const, url: String(config.content.instagram || ""), notice };
}

export function useWhatsApp(config: TemplateConfig) {
  const toast = useToast();
  return useCallback(
    (item?: string) => {
      const target = contactTarget(config, item);
      if (target.notice) toast(target.notice);
      if (target.url) window.open(target.url, "_blank", "noopener,noreferrer");
    },
    [config, toast],
  );
}

/* ───────── Categorias ───────── */

export function CategoryCard({
  item,
  index,
  cta,
  onQuote,
}: {
  item: Entity;
  index: number;
  cta: string;
  onQuote: (title: string) => void;
}) {
  return (
    <article className="cg-cat" data-reveal style={{ "--i": index % 3 } as React.CSSProperties}>
      {item.image && <div className="cg-cat-media">
        <Photo name={item.image || ""} alt={item.title} />
        {item.tag && <span className="cg-tag">{item.tag}</span>}
      </div>}
      <div className="cg-cat-body">
        <h3>{item.title}</h3>
        {item.description && <p>{item.description}</p>}
        <button className="cg-link" onClick={() => onQuote(item.title)} aria-label={`${cta}: ${item.title}`}>
          {cta} <ArrowUpRight size={16} />
        </button>
      </div>
    </article>
  );
}

/* ───────── Galeria com ampliação ───────── */

export function GalleryGrid({ items, onOpen }: { items: Entity[]; onOpen: (i: number) => void }) {
  return (
    <div className="cg-gallery">
      {items.map((g, i) => (
        <button
          key={g.id}
          className={`cg-shot ${i % 7 === 0 ? "wide" : ""} ${i % 5 === 3 ? "tall" : ""}`}
          data-reveal
          style={{ "--i": i % 4 } as React.CSSProperties}
          onClick={() => onOpen(i)}
          aria-label={`Ampliar: ${g.title}`}
        >
          <Photo name={g.image || ""} alt={g.title} />
          <span className="cg-shot-copy">
            <b>{g.title}</b>
            {g.description && <small>{g.description}</small>}
          </span>
          <span className="cg-shot-zoom" aria-hidden="true">
            <Sparkles size={15} />
          </span>
        </button>
      ))}
    </div>
  );
}

export function Lightbox({
  items,
  index,
  onClose,
  onIndex,
  onQuote,
}: {
  items: Entity[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
  onQuote?: (title: string) => void;
}) {
  const touchStart = useRef<number | null>(null);
  const open = index !== null && !!items[index];
  const item = open ? items[index as number] : null;
  const go = (step: number) => {
    if (index === null) return;
    onIndex((index + step + items.length) % items.length);
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index, items.length]);
  return (
    <Modal open={open} onClose={onClose} title={item?.title || "Galeria"} wide className="cg-lightbox">
      {item && (
        <div className="cg-lightbox-body">
          <div className="cg-lightbox-media"
            onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
            onTouchEnd={(event) => {
              const end = event.changedTouches[0]?.clientX;
              if (touchStart.current !== null && end !== undefined && Math.abs(end - touchStart.current) > 50) go(end < touchStart.current ? 1 : -1);
              touchStart.current = null;
            }}>
            <Photo key={item.id} name={item.image || ""} alt={item.title} loading="eager" />
            {items.length > 1 && (
              <>
                <button className="cg-lb-nav prev" onClick={() => go(-1)} aria-label="Imagem anterior">
                  <ChevronLeft size={20} />
                </button>
                <button className="cg-lb-nav next" onClick={() => go(1)} aria-label="Próxima imagem">
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
          <div className="cg-lightbox-foot">
            <div>
              <b>{item.title}</b>
              {item.description && <small>{item.description}</small>}
            </div>
            <span className="cg-lb-count">
              {(index ?? 0) + 1} / {items.length}
            </span>
          </div>
          {onQuote && <Button className="cg-lb-quote" onClick={() => onQuote(item.title)}>Quero personalizar <ArrowUpRight size={17} /></Button>}
        </div>
      )}
    </Modal>
  );
}

/* ───────── Botão flutuante ───────── */

export function FloatingWhats({ config, onClick }: { config: TemplateConfig; onClick: () => void }) {
  const label = channelText(config, "floatingCta", "Orçamento no WhatsApp");
  return (
    <button className="cg-float" onClick={onClick} aria-label={label}>
      <MessageCircle size={22} />
      <span>{label}</span>
    </button>
  );
}

/* ───────── Rodapé ───────── */

export function CgFooter({
  config,
  categories,
  onQuote,
}: {
  config: TemplateConfig;
  categories: Entity[];
  onQuote: (title?: string) => void;
}) {
  const c = config.content;
  const links = [
    { label: text(config, "navHome", "Início"), href: "#inicio" },
    { label: text(config, "navProducts", "Produtos"), href: "#produtos" },
    { label: text(config, "navAbout", "Sobre nós"), href: "#sobre" },
    { label: text(config, "navGallery", "Galeria"), href: "#galeria" },
    { label: text(config, "navContact", "Contato"), href: "#contato" },
  ];
  return (
    <footer className="cg-footer">
      <div className="cg-footer-top">
        <div className="cg-footer-brand">
          <div className="cg-footer-logo">
            {c.logo ? <img src={c.logo} alt="CG Estampas Personalizados" /> : <span>CG</span>}
            <b>{config.branding.name}</b>
          </div>
          <p>{c.footerText || config.branding.tagline}</p>
          <div className="cg-footer-social">
            <a href={c.instagram} target="_blank" rel="noopener noreferrer">
              <Instagram size={16} /> {c.instagramHandle || "Instagram"}
            </a>
            <button onClick={() => onQuote()}>
              <MessageCircle size={16} /> {waDigits(config) ? "WhatsApp" : "Orçamento"}
            </button>
          </div>
        </div>
        <div className="cg-footer-col">
          <b>{text(config, "footerNavLabel", "Navegação")}</b>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        <div className="cg-footer-col">
          <b>{text(config, "footerCategoriesLabel", "Categorias")}</b>
          {categories.slice(0, 6).map((cat) => (
            <button key={cat.id} onClick={() => onQuote(cat.title)}>
              {cat.title}
            </button>
          ))}
        </div>
        <div className="cg-footer-col">
          <b>{text(config, "footerContactLabel", "Contato")}</b>
          <a href={c.instagram} target="_blank" rel="noopener noreferrer">
            {c.instagramHandle}
          </a>
          <button onClick={() => onQuote()}>{channelText(config, "footerQuote", "Orçamentos pelo WhatsApp")}</button>
          <span className="cg-footer-note">Atendimento online · pedidos sob encomenda</span>
        </div>
      </div>
      <div className="cg-footer-word" aria-hidden="true">
        CG ESTAMPAS
      </div>
      <div className="cg-footer-bottom">
        <small>
          © {new Date().getFullYear()} {config.branding.name} Personalizados. {text(config, "rights", "Todos os direitos reservados.")}
        </small>
        <small>Personalizados feitos sob medida</small>
      </div>
    </footer>
  );
}

/* ───────── CTA final ───────── */

export function FinalCta({
  config,
  onQuote,
}: {
  config: TemplateConfig;
  onQuote: () => void;
}) {
  const c = config.content;
  return (
    <section className="cg-final" data-reveal>
      <i className="cg-final-glow" aria-hidden="true" />
      <div className="cg-final-inner">
        <h2>
          <Rich text={text(config, "finalTitle", "Tem uma ideia? Vamos transformar em realidade.")} />
        </h2>
        <p>{text(config, "finalText", "")}</p>
        <Button size="lg" onClick={onQuote}>
          <MessageCircle size={18} /> {channelText(config, "finalCta", "Personalize seu pedido pelo WhatsApp")}
        </Button>
      </div>
    </section>
  );
}

/* ───────── Contato ───────── */

export function ContactBlock({ config, onQuote }: { config: TemplateConfig; onQuote: () => void }) {
  const c = config.content;
  return (
    <div className="cg-contact">
      <button className="cg-contact-card" onClick={onQuote} data-reveal>
        <span className="cg-contact-icon">
          <MessageCircle size={22} />
        </span>
        <b>{channelText(config, "contactWhatsTitle", "WhatsApp")}</b>
        <p>{channelText(config, "contactWhatsText", "")}</p>
        <em>
          Solicitar orçamento <ArrowRight size={15} />
        </em>
      </button>
      <a className="cg-contact-card" href={c.instagram} target="_blank" rel="noopener noreferrer" data-reveal style={{ "--i": 1 }}>
        <span className="cg-contact-icon">
          <Instagram size={22} />
        </span>
        <b>{text(config, "contactInstaTitle", "Instagram")}</b>
        <p>{text(config, "contactInstaText", "")}</p>
        <em>
          {c.instagramHandle} <ArrowUpRight size={15} />
        </em>
      </a>
    </div>
  );
}
