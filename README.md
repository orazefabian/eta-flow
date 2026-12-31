# ETA Flow Card

[![hacs][hacs-badge]][hacs-url]
[![release][release-badge]][release-url]
![license][license-badge]

> ### 🤖 Written by an AI, supervised by an optimist
>
> An AI agent wrote basically all of this. I provided vibes and a heating system, plus the
> occasional "no, that's worse." It works, it looks decent, and the code is a fucking crime scene.
>
> Still saved me a few hours though, which I put toward things that actually matter, like
> Reels and a 40-minute video about AI slop ruining open source. Yeah, I know. Didn't stop me.
>
> PRs welcome, human authorship strictly optional at this point.

An animated heat-flow card for [Home Assistant][ha] that visualizes an
**ETA heating** system (pellet, log/wood or combined) — glowing nodes and flowing dots
showing heat moving between the boiler, buffer tank, solar collectors, hot water and
heating circuits.

Inspired by the look of [`power-flow-card-plus`][pfcp], but for heat instead of electricity.

The card follows your active Home Assistant theme:

<table>
  <tr>
    <td align="center"><img src="docs/screenshot-light.png" alt="ETA Flow Card in a light Home Assistant theme" width="420"></td>
    <td align="center"><img src="docs/screenshot-dark.png" alt="ETA Flow Card in a dark Home Assistant theme" width="420"></td>
  </tr>
  <tr>
    <td align="center"><sub>Light theme</sub></td>
    <td align="center"><sub>Dark theme</sub></td>
  </tr>
</table>

## ⚠️ Prerequisite: the ETA sensor integration

**This card does not talk to your heating system.** It only *visualizes* entities that
already exist in Home Assistant. You must first install an integration that exposes your
ETA data as sensors:

👉 **[meinETA/homeassistant-eta][eta-integration]** (recommended)

Once that integration is set up and you have entities like `sensor.eta_puffer_...`,
`sensor.eta_kessel_...`, etc., this card can draw them.

## Features

- Radial layout with the **Puffer** (buffer tank) as the central hub — rendered as a
  **stratified fill gauge** (level = charge %, warm-top / cool-bottom gradient), mirroring
  ETA's Schichtpuffer.
- Nodes for **Kessel** (boiler), **Solar**, **Warmwasser** (DHW), **Heizkreis**
  (heating circuit) and an optional second circuit **Heizkreis 2**.
- Two context badges: **Außentemperatur** (top-right, linked to the heating circuit it
  weather-compensates) and **Pelletvorrat** (a fuel-stock gauge).
- **Pump glyphs on any edge** that spin while their pump runs (Solar, Heizkreis, …).
- Optional **status pills** (Bereit / Heizen / Ausbrand), with per-state text and color
  mapping for long vendor wording, and **edge value labels**
  (flow temperature, ΔT, power) for at-a-glance feedback.
- Animated flow dots on each connection; **speed and direction driven per edge** by a
  power sensor, a pump/on-off state, or a temperature difference.
- Nodes you don't configure are hidden, so it adapts to simpler setups.
- Values follow your Home Assistant **locale and display precision**; an unavailable
  sensor shows a dash and a dashed ring instead of the word "unavailable".
- Labels stay readable on **narrow phone columns** (text never shrinks below a legible
  size, and the fine detail is dropped instead of squeezed).
- Standard **`tap_action` / `hold_action` / `double_tap_action`** on every node,
  connection and pump — more-info by default.
- Graphical editor for nodes *and* connections (layout/rewiring via YAML).

## Installation

### Option 1 — HACS (recommended)

1. In HACS, open the ⋮ menu → **Custom repositories**.
2. Add `https://github.com/orazefabian/eta-flow` with category **Dashboard**.
3. Search for **ETA Flow Card** and download it.
4. HACS adds the Lovelace resource automatically. (Reload your browser if the card
   doesn't appear yet.)

### Option 2 — Manual

1. Download `eta-flow-card.js` from the [latest release][release-url].
2. Copy it to `config/www/eta-flow-card.js`.
3. Add it as a resource: **Settings → Dashboards → ⋮ → Resources → Add resource**
   - URL: `/local/eta-flow-card.js`
   - Type: **JavaScript Module**

## Configuration

Add the card from the picker — it pre-fills any ETA sensors it recognizes — then refine it
in the graphical editor (entities, names, icons, colors and per-connection flow settings)
or paste the YAML below. Every `nodes` and `edges` entry is optional.

```yaml
type: custom:eta-flow-card
title: Heizung
show_edge_labels: true # show flow temp / ΔT / power on the connections
nodes:
  puffer:
    primary: sensor.eta_puffer_ladezustand # charge %
    secondary: sensor.eta_puffer_temp_oben # optional, e.g. °C
    level: sensor.eta_puffer_ladezustand # drives the stratified fill height
    layers: # top → bottom temperatures color the fill
      - sensor.eta_puffer_temp_oben
      - sensor.eta_puffer_temp_mitte
      - sensor.eta_puffer_temp_unten
  kessel:
    primary: sensor.eta_kessel_leistung
    state: sensor.eta_kessel_status # "Bereit"/"Heizen" pill
  solar:
    primary: sensor.eta_solar_kollektor_temp
  warmwasser:
    primary: sensor.eta_warmwasser_temp
  heizkreis:
    primary: sensor.eta_heizkreis_vorlauf_temp
  heizkreis2: # optional second heating circuit
    primary: sensor.eta_heizkreis2_vorlauf_temp
  aussen:
    primary: sensor.eta_aussentemperatur # corner badge, linked to Heizkreis
  vorrat:
    primary: sensor.eta_pellet_vorrat # fuel-stock gauge (0..100 by default)
edges:
  solar_to_puffer:
    type: state
    entity: binary_sensor.eta_solarpumpe
    active_states: ["on"]
  kessel_to_puffer:
    type: power
    entity: sensor.eta_kessel_leistung
    # power_reference: 15   # set for a boiler reporting kW instead of W
  puffer_to_warmwasser:
    type: delta
    from_entity: sensor.eta_puffer_temp_oben
    to_entity: sensor.eta_warmwasser_temp
  puffer_to_heizkreis:
    type: state
    entity: binary_sensor.eta_heizkreis_pumpe
    active_states: ["on"]
    label_entity: sensor.eta_heizkreis_vorlauf_temp # what the edge label shows
    pump: # a pump glyph on this edge
      entity: binary_sensor.eta_heizkreis_pumpe
      hide_label: true
  puffer_to_heizkreis2:
    type: state
    entity: binary_sensor.eta_heizkreis2_pumpe
    active_states: ["on"]
solarpumpe: # shorthand for a pump on the solar_to_puffer edge
  entity: binary_sensor.eta_solarpumpe
```

### Nodes

The card ships with ETA **default roles**, but the layout is a fully configurable
node/edge graph — you can recolor, relabel, resize, **reposition**, hide, or **add
entirely new nodes**, and rewire or add **edges**. The defaults:

| Key          | Default position  | Typical value                      |
| ------------ | ----------------- | ---------------------------------- |
| `puffer`     | center (hub)      | charge % + stratified temperatures |
| `solar`      | top               | collector temperature              |
| `kessel`     | bottom            | boiler temp / state                |
| `warmwasser` | left              | DHW temperature                    |
| `heizkreis`  | right             | flow temperature                   |
| `heizkreis2` | bottom-right      | 2nd circuit flow temperature       |
| `aussen`     | top-right badge   | outside temperature                |
| `vorrat`     | bottom-left gauge | fuel/supply gauge (e.g. pellets)   |

A node is drawn only when it has data (a `primary`, `level`, or `layers`); the Puffer hub
always shows. Every node is fully customizable:

| Option         | Description                                                              |
| -------------- | ------------------------------------------------------------------------ |
| `primary`      | entity shown as the big value (with its unit)                            |
| `secondary`    | optional entity shown as a smaller value below                           |
| `state`        | text/state entity rendered as a small pill (e.g. boiler `Heizen`); see below |
| `name`         | override the label under the circle                                      |
| `icon`         | override the mdi icon (shown above the value)                            |
| `color`        | ring / flow accent color                                                 |
| `radius`       | circle size in canvas units (≈ % of card width; e.g. `34`), default per role |
| `stroke_width` | outline thickness (default `2.5`)                                        |
| `x`, `y`       | center position on the `0..400` canvas (required for custom nodes)       |
| `kind`         | `circle` (default), `badge`, or `gauge`                                  |
| `hidden`       | force-hide a node even if it has data                                    |
| `tap_action`, `hold_action`, `double_tap_action` | standard HA actions (default: more-info on the node's entity) |

**Status pill** (`state`): the short form is just an entity id. ETA reports states like
`Kollektortemperatur zu niedrig`, which is far too long to fit inside a node, so the long
form adds a `map` that shortens and colors them:

```yaml
nodes:
  solar:
    primary: sensor.eta_solar_kollektor
    state:
      entity: sensor.eta_solar_zustand
      map:
        # A plain string just replaces the text …
        "Kollektor lädt Speicher": lädt
        # … an object also tints the pill.
        "Kollektortemperatur zu niedrig": { text: zu kalt, color: "#78909c" }
        "Störung": { color: "#f44336" } # keep the text, change the color only
        "Deaktiviert": { text: "" } # hide the pill entirely for this state
```

Keys are matched case-insensitively against the entity's raw state (`on`, `0`, `Mitte`) or
its formatted state (`Ein`), so both spellings work. A key with a blank YAML value
(`"Deaktiviert":`) hides the pill just like `{ text: "" }`. States you don't list are
shown as they are. Only the pill's tint changes — its text keeps the theme color, so any color you
pick stays readable. The card editor shows the pill as a plain entity picker and preserves
a `map` written in YAML.

**Puffer stratification** (any node with `level`/`layers`): `level` sets the fill height
(0..100 %, falls back to `primary`); `layers` is a top→bottom list of temperature entities
whose values color the fill with a warm-top / cool-bottom gradient.

**Gauge nodes** (`kind: gauge`): a fill bar is drawn under the value; tune its range with
`gauge: true|false`, `min`, and `max` (default `0`..`100`).

**Custom nodes** — add any node with an `x`/`y` position:

```yaml
nodes:
  keller:
    x: 90
    y: 330
    name: Keller
    icon: mdi:home-thermometer
    color: "#26c6da"
    primary: sensor.keller_temp
```

### Pumps

Any edge can carry a spinning **pump glyph** via a `pump:` block
(`entity`, `active_states`, `name`, `icon`, `color`, `hide_label`). The top-level
`solarpumpe:` key is a shorthand for a pump on the `solar_to_puffer` edge.

### Edges

Dots travel `from → to` when active. The default edge keys are `solar_to_puffer`,
`kessel_to_puffer`, `puffer_to_warmwasser`, `puffer_to_heizkreis`, `puffer_to_heizkreis2`.
Set `from`/`to` (node ids) on any edge to **rewire** it, or add a new key with `from`/`to`
to create a **custom edge** — e.g. `puffer_to_keller: { from: puffer, to: keller, ... }`.

| `type`  | Active when…                                   | Fields                          |
| ------- | ---------------------------------------------- | ------------------------------- |
| `power` | numeric `entity` magnitude > `threshold`       | `entity`, `threshold`, `invert`, `power_reference` |
| `state` | `entity` state is in `active_states`           | `entity`, `active_states`       |
| `delta` | `from_entity` warmer than `to_entity`          | `from_entity`, `to_entity`, `threshold` |

For `type: state` connections and pumps, `active_states` matches the raw or displayed
state without regard to case. For example, `["ON"]` and `["Ein"]` both match `on` displayed
as `Ein`. Numbers such as `[3]` match the text `"3"`. If omitted, only the raw state `on`
activates the connection or pump. Missing, `unknown` and `unavailable` states stay inactive.

For `type: power`, a negative value reverses the dot direction; `invert: true` flips it.
`power_reference` is the magnitude that maps to full dot speed (default `5000`, tuned for
watts). For a **wood/log boiler** with no power sensor, drive the charge edge from the
**Abgasgebläse** (flue-gas blower RPM) — e.g. `entity: sensor.<...>_abgasgeblase`,
`threshold: 50`, `power_reference: 1500` — so the dots flow while combustion is active.

Set `show_edge_labels: true` at the card level (or `show_label: true` per edge) to print the
driving value beside each connection; `label_entity` overrides which entity the label reads.

### Actions

Nodes, connections and pump glyphs take the standard Lovelace `tap_action`,
`hold_action` and `double_tap_action`. Tapping opens the more-info dialog of the entity
the shape represents unless you say otherwise; set them at card level to apply to
everything, or per node/edge/pump to override:

```yaml
type: custom:eta-flow-card
hold_action:
  action: more-info # hold anything for details
nodes:
  kessel:
    primary: sensor.eta_kessel_temp
    tap_action:
      action: navigate
      navigation_path: /lovelace/heizung
```

**Control links** — thin dashed, non-hydraulic hints (default: Außen → Heizkreis, i.e.
weather compensation). Override with `control_links: [{ from: aussen, to: heizkreis }]`.

## Development

```bash
scripts/setup     # install dependencies
scripts/develop   # rollup --watch → dist/eta-flow-card.js
scripts/lint      # eslint + prettier + tsc
npm test          # vitest (flow logic, gestures, rendering)
npm run demo      # build + serve a local mock preview (no Home Assistant needed)
```

`npm run demo` starts a static server at <http://localhost:8080/demo/> that renders the
card against mock ETA data, with sliders/toggles to preview how nodes light up and flow
dots react — including card width, unavailable sensors and the empty-card preview.
See [CONTRIBUTING.md](CONTRIBUTING.md).

## Disclaimer

Not affiliated with, endorsed by, or connected to ETA Heiztechnik GmbH. "ETA" is used only
to describe compatibility. Provided as-is under the [MIT License](LICENSE).

<!-- badges -->
[hacs-badge]: https://img.shields.io/badge/HACS-Custom-41BDF5.svg
[hacs-url]: https://github.com/orazefabian/eta-flow
[release-badge]: https://img.shields.io/github/v/release/orazefabian/eta-flow
[release-url]: https://github.com/orazefabian/eta-flow/releases
[license-badge]: https://img.shields.io/github/license/orazefabian/eta-flow
[ha]: https://www.home-assistant.io/
[pfcp]: https://github.com/flixlix/power-flow-card-plus
[eta-integration]: https://github.com/meinETA/homeassistant-eta
