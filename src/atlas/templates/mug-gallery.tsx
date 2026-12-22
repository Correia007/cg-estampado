import type { CSSProperties, PointerEvent } from "react";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import type { Entity } from "../types";

type Props = {
  items: Entity[];
  onOpen: (index: number) => void;
  onQuote: (title: string) => void;
};

function moveLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
  const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
  card.style.setProperty("--tilt-x", `${(0.5 - y) * 5}deg`);
  card.style.setProperty("--tilt-y", `${(x - 0.5) * 5}deg`);
  card.style.setProperty("--light-x", `${x * 100}%`);
  card.style.setProperty("--light-y", `${y * 100}%`);
}

function resetLight(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--tilt-x", "0deg");
  event.currentTarget.style.setProperty("--tilt-y", "0deg");
}

export function MugGallery({ items, onOpen, onQuote }: Props) {
  return (
    <div className="cg-mugs" data-testid="mug-gallery">
      {items.map((item, index) => (
        <div className="cg-mug-reveal" key={item.id} data-reveal style={{ "--i": index % 3 } as CSSProperties}>
          <article className="cg-mug-card" onPointerMove={moveLight} onPointerLeave={resetLight}>
            <button className="cg-mug-photo" onClick={() => onOpen(index)} aria-label={`Ampliar: ${item.title}`}>
              <img src={item.image} alt={item.title} loading="lazy" decoding="async" width={Number(item["width"]) || 1600} height={Number(item["height"]) || 1600} />
              <span className="cg-mug-light" aria-hidden="true" />
              <span className="cg-mug-zoom"><Maximize2 size={16} /> Ampliar</span>
            </button>
            <div className="cg-mug-details">
              <span className="cg-mug-number">{String(index + 1).padStart(2, "0")} / CG ESTAMPAS</span>
              <h3>{item.title}</h3>
              <button className="cg-link" aria-label={`Quero personalizar: ${item.title}`} onClick={() => onQuote(item.title)}>
                Quero personalizar <ArrowUpRight size={17} />
              </button>
            </div>
          </article>
        </div>
      ))}
    </div>
  );
}