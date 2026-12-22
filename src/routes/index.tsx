import { createFileRoute } from "@tanstack/react-router";
import Ecommerce from "../atlas/templates/ecommerce";
import { TemplateRoot } from "../atlas/shared/ui";
import configData from "../atlas/configs/ecommerce.json";
import type { TemplateConfig } from "../atlas/types";
import "../atlas/shared/styles.css";

const config = configData as TemplateConfig;
const title = "CG Estampas Personalizados · Canecas, camisetas e presentes personalizados";
const description = "CG Estampas Personalizados: canecas, camisetas, bonés, almofadas, nécessaires e t-shirts personalizados. Solicite seu orçamento.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <TemplateRoot config={config}>
      <Ecommerce config={config} />
    </TemplateRoot>
  );
}
