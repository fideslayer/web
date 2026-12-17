import { useCopilotAction } from "@copilotkit/react-core"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { ExternalLink, FileCheck2, Play, Server } from "lucide-react";
import Link from "next/link";
import { useTranslation, type TranslationKey } from "../../../i18n";
import {
  productCardsFromActionResult,
  type ProductCard,
  type ProductCardKind,
} from "./agent-product-action-result-model";
import "./agent-product-action-results.css";

const PRODUCT_CARD_ACTION = "surface_product_cards";

export { productCardsFromActionResult, type ProductCard };

export function AgentProductActionResults() {
  useCopilotAction({
    available: "frontend",
    name: PRODUCT_CARD_ACTION,
    render: ({ args, result }) => {
      const cards = productCardsFromActionResult(args, result);
      return cards.length > 0 ? <ProductCards cards={cards} /> : <></>;
    },
  });

  return null;
}

export function ProductCards({ cards }: { cards: ProductCard[] }) {
  const { t } = useTranslation();

  return (
    <section
      className="agent-product-action-results"
      aria-label={t("agent.productResults.aria")}
    >
      <p className="agent-product-action-results-heading">
        {t("agent.productResults.heading")}
      </p>
      <div className="agent-product-action-results-grid">
        {cards.map((card) => {
          const Icon = iconFor(card.kind);
          return (
            <Link
              className="agent-product-card"
              key={`${card.kind}-${card.id}`}
              href={card.path}
            >
              <span className="agent-product-card-icon" aria-hidden="true">
                <Icon size={16} strokeWidth={2} />
              </span>
              <span className="agent-product-card-content">
                <span className="agent-product-card-kind">
                  {t(labelKeyFor(card.kind))}
                </span>
                <strong>{card.title}</strong>
                {card.summary ? <span>{card.summary}</span> : null}
              </span>
              <ExternalLink
                className="agent-product-card-link-icon"
                aria-hidden="true"
                size={15}
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function iconFor(kind: ProductCardKind) {
  if (kind === "system") return Server;
  if (kind === "run") return Play;
  return FileCheck2;
}

function labelKeyFor(kind: ProductCardKind): TranslationKey {
  if (kind === "system") return "agent.productResults.system";
  if (kind === "run") return "agent.productResults.run";
  return "agent.productResults.evidence";
}
