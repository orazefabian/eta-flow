import { css } from "lit";

export const styles = css`
  /*
   * Follow the active Home Assistant theme so the card blends with every other
   * card in both light and dark themes. The hardcoded values are dark-theme
   * fallbacks for when a theme variable is missing.
   *
   * Nodes fill with the plain card background (white in light themes, dark at
   * night) — derived from the same variable chain ha-card uses, rather than
   * --secondary-background-color, which some themes leave light even in dark
   * mode. On hover the fill shifts to a subtle grey tint (see .ring:hover) for
   * feedback.
   */
  :host {
    --eta-line: var(--divider-color, #565656);
    --eta-text: var(--primary-text-color, #e1e1e1);
    --eta-text-dim: var(--secondary-text-color, #9e9e9e);
    --eta-node-fill: var(--ha-card-background, var(--card-background-color, #1c1c1c));
    /* Hover tint: card background nudged toward the text color. Fallback for
       WebKit < 16.2 (no color-mix) is --secondary-background-color, still a
       greyish surface; the color-mix line overrides it where supported. */
    --eta-node-fill-hover: var(--secondary-background-color, #444);
    --eta-node-fill-hover: color-mix(
      in srgb,
      var(--ha-card-background, var(--card-background-color, #1c1c1c)),
      var(--primary-text-color, #e1e1e1) 12%
    );
  }

  ha-card {
    /* inherit the standard themed card background instead of forcing dark */
    padding: 8px 8px 4px;
    overflow: hidden;
  }

  .title {
    color: var(--eta-text-dim);
    font-size: 0.95rem;
    padding: 6px 8px 2px;
  }

  /* shown instead of data when none of the configured entities exist yet */
  .hint {
    color: var(--eta-text-dim);
    font-size: 0.8rem;
    text-align: center;
    padding: 0 8px 6px;
  }

  .flow {
    width: 100%;
    aspect-ratio: 1 / 1;
    display: block;
  }

  /* clickable nodes open the entity's more-info dialog */
  .clickable {
    cursor: pointer;
  }
  .clickable:hover .ring,
  .clickable:hover .badge {
    fill: var(--eta-node-fill-hover);
  }

  /* wide invisible hit target so a thin edge is easy to click */
  .edge-hit {
    stroke: transparent;
    stroke-width: 18;
    fill: none;
    cursor: pointer;
    pointer-events: stroke;
  }

  /* connecting lines */
  .edge-line {
    stroke: var(--eta-line);
    stroke-width: 2;
    fill: none;
  }

  /* control link (e.g. outside temp -> heating circuit) */
  .ctrl-line {
    stroke: var(--eta-text-dim);
    stroke-width: 1.2;
    stroke-dasharray: 3 4;
    fill: none;
    opacity: 0.5;
  }

  .dot {
    fill: currentColor;
  }

  /* edge value label */
  .edge-label {
    fill: var(--eta-text-dim);
    font-size: 10px;
    text-anchor: middle;
    font-variant-numeric: tabular-nums;
  }

  /* hover feedback for the (clickable) connections */
  .edge-group:hover .edge-line {
    stroke: var(--eta-text-dim);
    stroke-width: 3;
  }

  /*
   * Labels float free between the nodes and can cross a connecting line, so they
   * get a halo in the card background color. Values inside a circle deliberately
   * do not — the ring already separates them from everything behind.
   */
  .edge-label {
    paint-order: stroke;
    stroke: var(--eta-node-fill);
    stroke-width: 3px;
    stroke-linejoin: round;
  }

  /* node circles (outline thickness set per-node via the stroke-width attribute) */
  .ring {
    fill: var(--eta-node-fill);
  }
  /* dim only the outline for inactive nodes — the fill must stay opaque so the
     edge line behind the node is never visible through it */
  .ring.inactive {
    stroke-opacity: 0.5;
  }
  .ring.active {
    filter: drop-shadow(0 0 5px currentColor);
  }
  /* a node whose entities are unavailable/unknown: dashed, dimmed, no glow */
  .ring.unavailable,
  .badge.unavailable {
    stroke-dasharray: 4 4;
    stroke-opacity: 0.35;
    filter: none;
  }

  /* stratified buffer fill */
  .strat-fill {
    opacity: 0.82;
  }

  .node-primary {
    fill: var(--eta-text);
    font-size: 15px;
    text-anchor: middle;
    font-weight: 500;
  }
  .node-secondary {
    fill: var(--eta-text-dim);
    font-size: 12px;
    text-anchor: middle;
  }
  .node-label {
    fill: var(--eta-text-dim);
    font-size: 13px;
    text-anchor: middle;
    /* edges can run straight through a name (Solar → Puffer): halo keeps it legible */
    paint-order: stroke;
    stroke: var(--eta-node-fill);
    stroke-width: 4px;
    stroke-linejoin: round;
  }

  /* text state pill (e.g. boiler Bereit/Heizen) */
  .pill-bg {
    fill: currentColor;
    opacity: 0.22;
  }
  .pill-text {
    fill: var(--eta-text);
    text-anchor: middle;
  }

  /* corner badge (Außentemperatur, Pelletvorrat) */
  .badge {
    fill: var(--eta-node-fill);
  }
  .badge-text {
    fill: var(--eta-text);
    font-size: 12px;
    text-anchor: middle;
  }

  /* badge fill gauge */
  .gauge-bg {
    fill: currentColor;
    opacity: 0.2;
  }
  .gauge-fill {
    fill: currentColor;
  }

  /* pump glyph (any edge) */
  .pump-ring {
    fill: var(--eta-node-fill);
    stroke-width: 2;
  }
  .pump-ring.inactive {
    stroke-opacity: 0.5;
  }
  .pump-ring.active {
    filter: drop-shadow(0 0 4px currentColor);
  }
  .pump-label {
    fill: var(--eta-text-dim);
    font-size: 11px;
    text-anchor: middle;
    paint-order: stroke;
    stroke: var(--eta-node-fill);
    stroke-width: 3px;
    stroke-linejoin: round;
  }

  /*
   * Icons are an HTML overlay on top of the SVG, positioned in % of the (square) flow
   * area — never inside a foreignObject, which WebKit fails to scale with the viewBox.
   * The wrapper is a query container so icon size can scale via cqw.
   */
  .flow-wrap {
    position: relative;
    container-type: inline-size;
  }
  .icon-overlay {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .node-icon {
    position: absolute;
    transform: translate(-50%, -50%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--eta-text);
    pointer-events: none;
  }
  .node-icon.pump.on {
    animation: spin-centered 1.6s linear infinite;
    filter: drop-shadow(0 0 3px currentColor);
  }
  @media (prefers-reduced-motion: reduce) {
    .node-icon.pump.on {
      animation: none;
    }
  }
  /* keep the centering translate while rotating */
  @keyframes spin-centered {
    from {
      transform: translate(-50%, -50%) rotate(0);
    }
    to {
      transform: translate(-50%, -50%) rotate(360deg);
    }
  }
`;
