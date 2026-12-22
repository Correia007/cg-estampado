// @ts-nocheck
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { TemplateConfig } from "../types";
import { Brand, Button, Photo, Rich, plain, useToast } from "./ui";

function strength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p) || p.length >= 14) s++;
  return s;
}
const LEVELS = ["Muito fraca", "Fraca", "Razoável", "Boa", "Forte"];

export function AuthPanel({
  config,
  onEnter,
  imageSrc,
}: {
  config: TemplateConfig;
  onEnter: () => void;
  imageSrc?: string;
}) {
  const [mode, setMode] = useState<"login" | "register" | "recover">("login"),
    [show, setShow] = useState(false),
    [success, setSuccess] = useState(false),
    [pwd, setPwd] = useState("");
  const toast = useToast();
  const c = config.content;
  const level = strength(pwd);
  const highlights = (config.collections.highlights || []).slice(0, 3);
  return (
    <main id="main" className="auth-layout">
      <section className="auth-visual">
        <Photo
          name={imageSrc || c.heroImage}
          alt={c.heroAlt || `Imagem de ${config.branding.name}`}
          loading="eager"
        />
        <i className="auth-veil" />
        <i className="grain" />
        <div className="auth-visual-top">
          <Brand config={config} />
          <span className="auth-chip">{config.branding.tagline}</span>
        </div>
        <div className="auth-visual-copy">
          <span className="pill">
            <span className="pill-tag">
              <Sparkles size={12} />
            </span>
            {c.visualBadge || config.branding.tagline}
          </span>
          <h1>
            <Rich text={c.headline} />
          </h1>
          <p>{c.visualDescription || c.description}</p>
          {highlights.length > 0 && (
            <ul className="auth-highlights">
              {highlights.map((h) => (
                <li key={h.id}>
                  <CheckCircle2 size={17} />
                  {h.title}
                </li>
              ))}
            </ul>
          )}
          {c.quote && (
            <figure className="auth-quote glass">
              <blockquote>“{c.quote}”</blockquote>
              {c.quoteAuthor && <figcaption>{c.quoteAuthor}</figcaption>}
            </figure>
          )}
          <div className="auth-visual-bottom">
            <span>{c.visualFooter || config.branding.tagline}</span>
          </div>
        </div>
      </section>
      <section className="auth-form-side">
        <div className="auth-mobile-brand">
          <Brand config={config} />
        </div>
        <div className="auth-box" key={mode + String(success)}>
          {success ? (
            <div className="success-card">
              <span className="success-seal">
                <CheckCircle2 size={34} />
              </span>
              <h2>{mode === "recover" ? "Verifique seu e-mail" : "Conta criada!"}</h2>
              <p>
                {mode === "recover"
                  ? "Enviamos as instruções de recuperação para o seu e-mail."
                  : "Sua conta foi criada com sucesso! Você já pode acessar o sistema."}
              </p>
              <Button
                onClick={() => {
                  setMode("login");
                  setSuccess(false);
                }}
              >
                Voltar para entrar
              </Button>
            </div>
          ) : (
            <>
              <span className="auth-icon">
                {mode === "recover" ? <KeyRound size={22} /> : <Mail size={22} />}
              </span>
              {c.eyebrow && <span className="eyebrow">{c.eyebrow}</span>}
              <h2>
                {mode === "login"
                  ? c.loginTitle || "Acesse sua conta"
                  : mode === "register"
                    ? c.registerTitle || "Crie sua conta"
                    : c.recoverTitle || "Recupere sua senha"}
              </h2>
              <p className="auth-sub">
                {mode === "login"
                  ? c.description
                  : mode === "register"
                    ? c.registerDescription || c.description
                    : c.recoverDescription || "Informe seu e-mail para recuperar o acesso."}
              </p>
              {mode !== "recover" && (
                <div className="auth-tabs" role="tablist">
                  <span className={`auth-tab-glider ${mode}`} aria-hidden="true" />
                  <button
                    role="tab"
                    aria-selected={mode === "login"}
                    className={mode === "login" ? "active" : ""}
                    onClick={() => setMode("login")}
                  >
                    Entrar
                  </button>
                  <button
                    role="tab"
                    aria-selected={mode === "register"}
                    className={mode === "register" ? "active" : ""}
                    onClick={() => setMode("register")}
                  >
                    Criar conta
                  </button>
                </div>
              )}
              {mode !== "recover" && (
                <>
                  <div className="auth-social">
                    <button
                      type="button"
                      onClick={() => toast("Conectando com provedor de login social...")}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                        <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z" />
                      </svg>
                      Google
                    </button>
                    <button
                      type="button"
                      onClick={() => toast("Conectando com provedor de login social...")}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                        <path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 .1-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z" />
                      </svg>
                      Apple
                    </button>
                  </div>
                  <div className="auth-divider">
                    <span>ou continue com e-mail</span>
                  </div>
                </>
              )}
              <form
                className="form-stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (mode === "login") {
                    toast("Login realizado com sucesso!");
                    onEnter();
                  } else setSuccess(true);
                  e.currentTarget.reset();
                  setPwd("");
                }}
              >
                {mode === "register" && (
                  <label className="field">
                    <span>Nome completo</span>
                    <input autoComplete="name" placeholder="Como podemos chamar você?" required />
                  </label>
                )}
                <label className="field">
                  <span>E-mail</span>
                  <input type="email" autoComplete="email" placeholder="voce@exemplo.com" required />
                </label>
                {mode !== "recover" && (
                  <label className="field">
                    <span className="between">
                      Senha
                      {mode === "login" && (
                        <button type="button" className="text-button" onClick={() => setMode("recover")}>
                          Esqueci a senha
                        </button>
                      )}
                    </span>
                    <div className="password-wrap">
                      <input
                        type={show ? "text" : "password"}
                        aria-label="Senha"
                        aria-describedby="auth-password-hint"
                        autoComplete={mode === "login" ? "current-password" : "new-password"}
                        placeholder="••••••••"
                        required
                        minLength={8}
                        value={pwd}
                        onChange={(e) => setPwd(e.target.value)}
                      />
                      <button
                        type="button"
                        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                        onClick={() => setShow(!show)}
                      >
                        {show ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {mode === "register" ? (
                      <span className="pwd-meter" data-level={level} id="auth-password-hint">
                        <span className="pwd-bars">
                          {[1, 2, 3, 4].map((n) => (
                            <i key={n} className={n <= level ? "on" : ""} />
                          ))}
                        </span>
                        <small>{pwd ? LEVELS[level] : "Mínimo de 8 caracteres"}</small>
                      </span>
                    ) : (
                      <small id="auth-password-hint" className="field-hint">
                        Mínimo de 8 caracteres.
                      </small>
                    )}
                  </label>
                )}
                {mode === "register" && (
                  <label className="auth-consent">
                    <input type="checkbox" required />
                    Concordo com os termos de uso.
                  </label>
                )}
                <Button type="submit" size="lg" className="full">
                  {mode === "login"
                    ? c.cta || "Entrar"
                    : mode === "register"
                      ? "Criar minha conta"
                      : "Enviar link de recuperação"}
                  <ArrowRight size={18} />
                </Button>
                {mode === "recover" && (
                  <Button variant="ghost" type="button" onClick={() => setMode("login")}>
                    Voltar para entrar
                  </Button>
                )}
              </form>
              <div className="auth-demo">
                <ShieldCheck size={16} />
                <p>Sistema Sincronizado. Sem autenticação real ou armazenamento de senhas.</p>
              </div>
            </>
          )}
        </div>
        <div className="auth-bottom">
          <span>© {new Date().getFullYear()} {config.branding.name}</span>
          <span>{plain(config.branding.tagline)}</span>
        </div>
      </section>
    </main>
  );
}
