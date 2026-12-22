// @ts-nocheck
/*
 * CG Estampas Personalizados · site comercial
 * Estrutura: header fixo → hero → categorias → destaques → galeria → sobre →
 * como funciona → CTA final → contato → rodapé. Todos os textos e imagens vêm
 * de src/atlas/configs/ecommerce.json.
 */
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Camera as Instagram, Menu, MessageCircle, Sparkles, X } from "lucide-react";
import type { Entity, TemplateProps } from "../types";
import { text } from "../types";
import { Button, Photo, Rich } from "../shared/ui";
import { Icon, Section, Steps } from "../shared/blocks";
import {
  CategoryCard,
  CgFooter,
  ContactBlock,
  FinalCta,
  FloatingWhats,
  Lightbox,
  channelText,
  useWhatsApp,
} from "./cg-parts";
import { MugGallery } from "./mug-gallery";
import { ProductStage } from "./product-stage";
import "./ecommerce.css";

/* ───────── Header fixo com blur ───────── */

function CgHeader({ config, onQuote }: { config: TemplateProps["config"]; onQuote: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  const links = [
    { label: text(config, "navHome", "Início"), href: "#inicio" },
    { label: text(config, "navProducts", "Produtos"), href: "#produtos" },
    { label: text(config, "navAbout", "Sobre nós"), href: "#sobre" },
    { label: text(config, "navGallery", "Galeria"), href: "#galeria" },
    { label: text(config, "navContact", "Contato"), href: "#contato" },
  ];
  const logo = config.content.logo;
  return (
    <header className={`cg-header ${scrolled ? "scrolled" : ""} ${open ? "open" : ""}`}>
      <div className="cg-header-inner">
        <a href="#inicio" className="cg-logo" aria-label="CG Estampas Personalizados, início">
          {logo ? <img src={logo} alt="CG Estampas Personalizados" /> : <span className="cg-logo-mark">CG</span>}
          <span className="cg-logo-text">
            <b>CG Estampas</b>
            <small>Personalizados</small>
          </span>
        </a>
        <nav className="cg-nav" aria-label="Navegação principal">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="cg-header-actions">
          <Button className="cg-header-cta" onClick={onQuote}>
            {text(config, "ctaQuote", "Solicitar orçamento")} <ArrowUpRight size={16} />
          </Button>
          <button
            className="cg-burger"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <div className="cg-mobile" aria-hidden={!open}>
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <Button
          className="full"
          onClick={() => {
            setOpen(false);
            onQuote();
          }}
        >
          <MessageCircle size={17} /> {text(config, "ctaQuote", "Solicitar orçamento")}
        </Button>
        <a className="cg-mobile-ig" href={config.content.instagram} target="_blank" rel="noopener noreferrer">
          <Instagram size={16} /> {config.content.instagramHandle}
        </a>
      </div>
    </header>
  );
}

/* ───────── Página ───────── */

export default function Ecommerce({ config }: TemplateProps) {
  const quote = useWhatsApp(config);
  const categories = (config.collections.categories || []) as Entity[];
  const featured = (config.collections.featured || []) as Entity[];
  const gallery = (config.collections.gallery || []) as Entity[];
  const shirts = (config.collections.shirts || []) as Entity[];
  const [shirtLightbox, setShirtLightbox] = useState<number | null>(null);
  const highlights = (config.collections.highlights || []) as Entity[];
  const steps = (config.collections.steps || []) as Entity[];
  const points = (config.collections.aboutPoints || []) as string[];
  const c = config.content;
  const [lightbox, setLightbox] = useState<number | null>(null);

  const onQuote = (item?: string) => quote(item);

  const heroImage = c.heroImage || categories[0]?.image || "";
  const featuredMain = featured[0];
  const featuredRest = useMemo(() => featured.slice(1, 3), [featured]);

  return (
    <>
      <CgHeader config={config} onQuote={() => onQuote()} />
      <main id="main" className="cg-main">
        {/* HERO */}
        <section className="cg-hero" id="inicio">
          <i className="cg-hero-glow" aria-hidden="true" />
          <div className="cg-hero-pin">
          <div className="cg-hero-inner">
            <div className="cg-hero-copy">
              <span className="cg-pill hero-enter">
                <Sparkles size={13} /> {text(config, "heroBadge", "Personalizados feitos sob medida")}
              </span>
              <h1 className="display hero-enter">
                <Rich text={c.headline} />
              </h1>
              <p className="lead hero-enter hero-delay">{c.description}</p>
              <div className="hero-actions hero-enter hero-delay">
                <Button size="lg" onClick={() => document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth" })}>
                  {text(config, "cta", "Conheça nossos produtos")} <ArrowRight size={18} />
                </Button>
                <Button size="lg" variant="secondary" onClick={() => onQuote()}>
                  <MessageCircle size={17} /> {text(config, "ctaSecondary", "Solicite seu orçamento")}
                </Button>
              </div>
              <ul className="cg-hero-tags hero-enter hero-delay-2">
                {highlights.map((h) => (
                  <li key={h.id}>
                    <Icon name={h.icon} size={16} />
                    <span>
                      <b>{h.title}</b>
                      <small>{h.description}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="cg-hero-visual hero-enter hero-delay">
              <ProductStage image={heroImage} />
              <button className="cg-hero-card glass" onClick={() => onQuote(featuredMain?.title || "canecas personalizadas")}>
                <span className="cg-hero-card-icon">
                  <Icon name="gift" size={18} />
                </span>
                <span>
                  <b>{text(config, "heroCardTitle", "Canecas personalizadas")}</b>
                  <small>{text(config, "heroCardText", "O presente que mais sai daqui")}</small>
                </span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
          <div className="cg-hero-bottom"><span>CRIATIVIDADE QUE GANHA FORMA</span><a href="#galeria">Explore nossos trabalhos <ArrowRight size={15} /></a><span>FEITO SOB ENCOMENDA</span></div>
          </div>
          <div className="cg-hero-run" aria-hidden="true" />
        </section>

        {/* SOBRE */}
        <Section id="sobre" tone="alt" eyebrow={text(config, "aboutEyebrow", "Sobre a CG Estampas")} title={text(config, "aboutTitle", "Mais do que produtos, criamos presentes especiais")}>
          <div className="cg-about">
            <div className="cg-about-media" data-reveal>
              <Photo name={c.aboutImage || ""} alt={c.aboutAlt || "Peças personalizadas"} />
              <i className="cg-about-glow" aria-hidden="true" />
            </div>
            <div className="cg-about-copy" data-reveal>
              <p className="cg-about-text">{text(config, "aboutText", "")}</p>
              <ul className="cg-about-list">
                {points.map((p) => (
                  <li key={p}>
                    <Sparkles size={15} /> {p}
                  </li>
                ))}
              </ul>
              <Button variant="secondary" onClick={() => onQuote()}>
                {text(config, "aboutCta", "Falar com a CG")} <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </Section>

        {/* CATEGORIAS */}
        <Section
          id="produtos"
          eyebrow={text(config, "categoriesEyebrow", "Catálogo")}
          title={text(config, "categoriesTitle", "Escolha o que personalizar")}
          description={text(config, "categoriesText", "")}
        >
          <div className="cg-cats">
            {categories.map((cat, i) => (
              <CategoryCard key={cat.id} item={cat} index={i} cta={text(config, "categoryCta", "Solicitar orçamento")} onQuote={onQuote} />
            ))}
          </div>
        </Section>

        {/* GALERIA */}
        <Section
          id="galeria"
          eyebrow={text(config, "galleryEyebrow", "Galeria")}
          title={text(config, "galleryTitle", "Peças que já saíram daqui")}
          description={text(config, "galleryText", "")}
        >
          <MugGallery items={gallery} onOpen={setLightbox} onQuote={onQuote} />
          <p className="cg-gallery-hint">{text(config, "galleryHint", "")}</p>
          <div className="cg-section-cta" data-reveal>
            <Button onClick={() => onQuote("canecas personalizadas")}><MessageCircle size={17} /> Pedir orçamento de canecas</Button>
          </div>
        </Section>

        <Section id="camisetas" tone="alt" eyebrow="Vista sua ideia" title="Camisetas *Personalizadas*" description="Estampas com personalidade. Veja as fotografias originais dos nossos trabalhos.">
          <div className="cg-shirt-gallery"><MugGallery items={shirts} onOpen={setShirtLightbox} onQuote={onQuote} /></div>
          <div className="cg-section-cta" data-reveal>
            <Button onClick={() => onQuote("camisetas personalizadas")}><MessageCircle size={17} /> Pedir orçamento de camisetas</Button>
          </div>
        </Section>

        {/* COMO FUNCIONA */}
        <Section
          id="como-funciona"
          eyebrow={text(config, "stepsEyebrow", "Como funciona")}
          title={text(config, "stepsTitle", "Do primeiro contato ao presente pronto")}
          description={channelText(config, "stepsText", "")}
        >
          <Steps items={steps} />
        </Section>

        {/* DESTAQUES */}
        <Section
          id="trabalhos"
          tone="alt"
          eyebrow={text(config, "featuredEyebrow", "Destaques")}
          title={text(config, "featuredTitle", "Canecas que viram lembrança")}
          description={text(config, "featuredText", "")}
        >
          <div className="cg-featured">
            {featuredMain && (
              <button className="cg-feat-main" data-reveal onClick={() => onQuote(featuredMain.title)}>
                <Photo name={featuredMain.image || ""} alt={featuredMain.title} />
                <span className="cg-feat-copy">
                  {featuredMain.tag && <small>{featuredMain.tag}</small>}
                  <b>{featuredMain.title}</b>
                  <span>{featuredMain.description}</span>
                  <em>
                    {text(config, "featuredCta", "Quero uma caneca personalizada")} <ArrowUpRight size={16} />
                  </em>
                </span>
              </button>
            )}
            <div className="cg-feat-side">
              {featuredRest.map((f, i) => (
                <button key={f.id} className="cg-feat-card" data-reveal style={{ "--i": i + 1 }} onClick={() => onQuote(f.title)}>
                  <Photo name={f.image || ""} alt={f.title} />
                  <span>
                    {f.tag && <small>{f.tag}</small>}
                    <b>{f.title}</b>
                    <span>{f.description}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </Section>

        <Section id="videos" tone="alt" eyebrow="Por dentro da CG" title="Conheça o nosso *universo.*" description="Acompanhe nossas criações e novidades no Instagram oficial.">
          <a className="cg-studio-link" href={c.instagram} target="_blank" rel="noopener noreferrer" data-reveal><Instagram size={30} /><span><b>Da ideia à estampa.</b><small>{c.instagramHandle}</small></span><span className="cg-link">Acompanhe no Instagram <ArrowUpRight size={20} /></span></a>
        </Section>

        <FinalCta config={config} onQuote={() => onQuote()} />

        {/* CONTATO */}
        <Section
          id="contato"
          eyebrow={text(config, "contactEyebrow", "Contato")}
          title={text(config, "contactTitle", "Fale direto com a CG Estampas")}
          description={channelText(config, "contactText", "")}
        >
          <ContactBlock config={config} onQuote={() => onQuote()} />
        </Section>
      </main>

      <CgFooter config={config} categories={categories} onQuote={onQuote} />
      <FloatingWhats config={config} onClick={() => onQuote()} />
      <Lightbox items={shirts} index={shirtLightbox} onClose={() => setShirtLightbox(null)} onIndex={setShirtLightbox} onQuote={onQuote} />
      <Lightbox items={gallery} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} onQuote={onQuote} />
    </>
  );
}
