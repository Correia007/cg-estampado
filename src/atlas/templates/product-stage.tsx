import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const Mug3D = lazy(() => import("./mug-3d"));

type Mode = "pending" | "3d" | "photo";

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override componentDidCatch() { this.props.onFailure(); }
  override render() { return this.state.failed ? null : this.props.children; }
}

function canRender3d() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Hero product stage: a real 3D mug whose turn follows the scroll position
 * while the hero stays pinned. The mug stays inside its own stage.
 */
export function ProductStage({ image }: { image: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const wake = useRef<(() => void) | null>(null);
  const [mode, setMode] = useState<Mode>("pending");
  const [still, setStill] = useState(false);
  const [compact, setCompact] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 760px)");
    const root = stage.current?.closest(".template-root");
    const sync = () => {
      setStill(reduced.matches || Boolean(root?.classList.contains("motion-paused")));
      setCompact(small.matches);
    };
    sync();
    setMode(canRender3d() ? "3d" : "photo");
    reduced.addEventListener("change", sync);
    small.addEventListener("change", sync);
    const observer = new MutationObserver(sync);
    if (root) observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      reduced.removeEventListener("change", sync);
      small.removeEventListener("change", sync);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const hero = stage.current?.closest<HTMLElement>(".cg-hero");
    const pin = hero?.querySelector<HTMLElement>(".cg-hero-pin");
    const run = hero?.querySelector<HTMLElement>(".cg-hero-run");
    let frame = 0;
    let stickTop = 0;
    const measure = () => {
      if (!pin) return;
      const header = document.querySelector<HTMLElement>(".cg-header")?.offsetHeight ?? 0;
      // A pin taller than the screen sticks by its bottom edge, so the mug stays in view.
      stickTop = Math.min(header, window.innerHeight - pin.offsetHeight);
      pin.style.top = `${stickTop}px`;
    };
    const update = () => {
      frame = 0;
      const page = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.current?.style.setProperty("--progress", String(window.scrollY / page));
      const distance = run?.offsetHeight ?? 0;
      const value = hero && distance > 1 ? Math.min(1, Math.max(0, (stickTop - hero.getBoundingClientRect().top) / distance)) : 0;
      progress.current = value;
      stage.current?.style.setProperty("--turn", value.toFixed(4));
      wake.current?.();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const observer = typeof ResizeObserver === "undefined" || !pin ? null : new ResizeObserver(onResize);
    if (pin) observer?.observe(pin);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setMode("photo"), []);
  const onRotation = useCallback((degrees: number) => {
    stage.current?.setAttribute("data-rotation", String(degrees));
  }, []);

  return (
    <>
      <div ref={bar} className="cg-progress" data-testid="scroll-progress" aria-hidden="true" />
      <div ref={stage} className="cg-product-stage" data-testid="product-stage" data-mode={mode} data-scene-ready={ready ? "" : undefined}>
        <span className="cg-stage-waves" aria-hidden="true" />
        <span className="cg-stage-orbit" aria-hidden="true" />
        <span className="cg-stage-word" aria-hidden="true">FEITO PARA VOCÊ</span>
        <div
          className="cg-stage-scene"
          role="img"
          aria-label={mode === "photo" ? "Fotografia da caneca CG Estampas" : "Caneca de cerâmica branca com a estampa preta e dourada da CG Estampas, em 3D"}
        >
          {mode === "3d" && (
            <SceneBoundary onFailure={onFailure}>
              <Suspense fallback={null}>
                <Mug3D progress={progress} wake={wake} still={still} compact={compact} onReady={onReady} onRotation={onRotation} onFailure={onFailure} />
              </Suspense>
            </SceneBoundary>
          )}
          {mode === "photo" && (
            <div className="cg-stage-crop">
              <img src={image} alt="" width={1595} height={800} decoding="async" />
            </div>
          )}
        </div>
        <span className="cg-stage-floor" aria-hidden="true" />
        <div className="cg-stage-caption">
          <span>ESTAMPA COM IDENTIDADE</span>
          <b>Um detalhe. Toda a diferença.</b>
          {mode === "3d" && !still && (
            <small className="cg-stage-dial">
              <i aria-hidden="true" /> Role a página para girar · 360°
            </small>
          )}
        </div>
      </div>
    </>
  );
}
