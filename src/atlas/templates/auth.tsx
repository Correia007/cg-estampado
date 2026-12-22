// @ts-nocheck
import { useState } from "react";
import { ArrowRight, Laptop, LogOut, MonitorSmartphone, PlayCircle, ShieldCheck, Smartphone, X } from "lucide-react";
import type { TemplateProps, Entity } from "../types";
import { list, text, useAtlasList } from "../types";
import { AuthPanel } from "../shared/auth-panel";
import { Avatar, Badge, Brand, Button, IconButton, Progress, Rich, useToast } from "../shared/ui";
import { Aurora, Icon } from "../shared/blocks";
import "./auth.css";

export default function Auth({ config, imageSrc }: TemplateProps & { imageSrc?: string }) {
  const [entered, setEntered] = useState(false);
  return entered ? (
    <Welcome config={config} onExit={() => setEntered(false)} />
  ) : (
    <AuthPanel config={config} imageSrc={imageSrc} onEnter={() => setEntered(true)} />
  );
}

const deviceIcon = (s = "") =>
  /celular|iphone|android|smartphone/i.test(s) ? <Smartphone size={18} /> : /tablet|ipad/i.test(s) ? <MonitorSmartphone size={18} /> : <Laptop size={18} />;

/** Tela pós-login: boas-vindas, retomada, sessões e checklist de segurança. */
function Welcome({ config, onExit }: { config: TemplateProps["config"]; onExit: () => void }) {
  const toast = useToast();
  const me = text(config, "userName", "Marina Costa");
  const [sessions, setSessions] = useAtlasList(config, "sessions"),
    [checks, setChecks] = useAtlasList(config, "security");
  const recent = list(config, "recent");
  const score = checks.length ? Math.round((checks.filter((c) => c.status === "on").length / checks.length) * 100) : 100;
  const others = sessions.filter((s) => s.tag !== "current");
  const end = (s: Entity) => {
    setSessions((p) => p.filter((x) => x.id !== s.id));
    toast(`Sessão encerrada: ${s.title}.`);
  };
  return (
    <main id="main" className="ath-home">
      <Aurora className="soft" />
      <header className="ath-top">
        <Brand config={config} />
        <span className="ath-chip">
          <span className="live-dot" />
          {text(config, "sessionLabel", "Sessão segura · demonstração")}
        </span>
        <div className="ath-user">
          <Avatar name={me} size={36} />
          <span>
            <b>{me}</b>
            <small>{text(config, "userRole", "Conta pessoal")}</small>
          </span>
          <IconButton label="Sair" onClick={onExit}>
            <LogOut size={18} />
          </IconButton>
        </div>
      </header>

      <section className="ath-hero">
        <span className="eyebrow hero-enter">{text(config, "welcomeEyebrow", "Acesso confirmado")}</span>
        <h1 className="hero-enter hero-delay">
          <Rich text={text(config, "welcomeTitle", "Você chegou ao *seu espaço.*")} />
        </h1>
        <p className="hero-enter hero-delay-2">{text(config, "welcomeText", "")}</p>
        <div className="hero-actions hero-enter hero-delay-2">
          <Button size="lg" onClick={() => toast(text(config, "continueToast", "Retomada demonstrativa: conecte o seu produto aqui."))}>
            {text(config, "welcomeCta", "Continuar de onde parei")}
            <ArrowRight size={18} />
          </Button>
          <Button size="lg" variant="secondary" onClick={onExit}>
            <LogOut size={17} /> Sair da demonstração
          </Button>
        </div>
        <small className="ath-last">{text(config, "lastAccess", "")}</small>
      </section>

      <section className="ath-grid">
        {recent.length > 0 && (
          <article className="ath-card ath-recent">
            <div className="ath-card-head">
              <h2>{text(config, "recentTitle", "Continue de onde parou")}</h2>
              <Badge tone="accent">{recent.length}</Badge>
            </div>
            <ul>
              {recent.map((r, i) => (
                <li key={r.id} style={{ "--i": i } as React.CSSProperties}>
                  <span className="ath-recent-icon">
                    <Icon name={r.icon} size={20} fallback="book" />
                  </span>
                  <div>
                    <b>{r.title}</b>
                    <small>{r.subtitle}</small>
                    <Progress value={r.progress || 0} />
                  </div>
                  <IconButton label={`Retomar ${r.title}`} onClick={() => toast(`Abrindo “${r.title}” (demonstração).`)}>
                    <PlayCircle size={22} />
                  </IconButton>
                </li>
              ))}
            </ul>
          </article>
        )}

        <article className="ath-card ath-security">
          <div className="ath-card-head">
            <h2>{text(config, "securityTitle", "Segurança da conta")}</h2>
            <span className={`ath-score ${score >= 75 ? "good" : "low"}`}>{score}%</span>
          </div>
          <div className="ath-meter" aria-hidden="true">
            <i style={{ width: `${score}%` }} />
          </div>
          <ul>
            {checks.map((c) => (
              <li key={c.id}>
                <span className="ath-check-icon">
                  <Icon name={c.icon} size={16} fallback="shield" />
                </span>
                <span>
                  <b>{c.title}</b>
                  <small>{c.description}</small>
                </span>
                <input
                  type="checkbox"
                  className="switch"
                  aria-label={c.title}
                  checked={c.status === "on"}
                  onChange={(e) => {
                    setChecks((p) => p.map((x) => (x.id === c.id ? { ...x, status: e.target.checked ? "on" : "off" } : x)));
                    toast(`${c.title}: ${e.target.checked ? "ativado" : "desativado"} (simulação).`);
                  }}
                />
              </li>
            ))}
          </ul>
        </article>

        <article className="ath-card ath-sessions">
          <div className="ath-card-head">
            <h2>{text(config, "sessionsTitle", "Sessões ativas")}</h2>
            {others.length > 0 && (
              <button
                className="text-button"
                onClick={() => {
                  setSessions((p) => p.filter((s) => s.tag === "current"));
                  toast("Todas as outras sessões foram encerradas (simulação).");
                }}
              >
                Encerrar outras
              </button>
            )}
          </div>
          <ul>
            {sessions.map((s) => (
              <li key={s.id} className={s.tag === "current" ? "current" : ""}>
                <span className="ath-device">{deviceIcon(s.title)}</span>
                <span>
                  <b>{s.title}</b>
                  <small>
                    {s.location} · {s.time}
                  </small>
                </span>
                {s.tag === "current" ? (
                  <Badge tone="success">Esta sessão</Badge>
                ) : (
                  <IconButton label={`Encerrar ${s.title}`} onClick={() => end(s)}>
                    <X size={16} />
                  </IconButton>
                )}
              </li>
            ))}
          </ul>
          <p className="ath-note">
            <ShieldCheck size={16} />
            {text(config, "entryNote", "Esta tela confirma apenas a navegação da demonstração. Conecte seu provedor de autenticação para proteger o produto real.")}
          </p>
        </article>
      </section>
    </main>
  );
}
