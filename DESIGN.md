---
name: FHIR 漸進式學習 — Ward Wayfinding
description: A corridor-signage learning system where studying FHIR reads like navigating a hospital, not clearing a game board.
colors:
  paper: "#F7F4EC"
  panel: "#FFFFFF"
  ink: "#16181B"
  ink-soft: "#4B4E52"
  line: "#D9D3C4"
  signal-amber: "#F4A824"
  signal-ink: "#16181B"
  signal-deep: "#B87F12"
  locked: "#C7C2B7"
  locked-bg: "#ECE8DD"
  ok-green: "#2F855A"
  ok-bg: "#E4F3EA"
  err-red: "#C0392B"
  err-bg: "#FBE7E4"
  zone-1-teal: "#0E7C7B"
  zone-2-violet: "#5B4B8A"
  zone-3-slate: "#5C7080"
  zone-4-coral: "#C0392B"
  zone-5-blue: "#2F6F8F"
  zone-6-ochre: "#7A6A3E"
  zone-7-olive: "#4B5F3A"
typography:
  ui:
    fontFamily: "Overpass, Noto Sans TC, -apple-system, BlinkMacSystemFont, Segoe UI, PingFang TC, Microsoft JhengHei, sans-serif"
    fontWeight: 700
  mono:
    fontFamily: "Overpass Mono, SFMono-Regular, Consolas, Menlo, monospace"
    fontWeight: 400
rounded:
  sm: "3px"
  lg: "6px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "22px"
components:
  button-primary:
    backgroundColor: "{colors.signal-amber}"
    textColor: "{colors.signal-ink}"
    rounded: "{rounded.sm}"
    padding: "13px 20px"
  button-primary-disabled:
    backgroundColor: "{colors.locked-bg}"
    textColor: "{colors.locked}"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "11px 18px"
  checkpoint-completed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.signal-amber}"
    rounded: "{rounded.sm}"
    size: "60px"
  checkpoint-unlocked:
    backgroundColor: "{colors.signal-amber}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    size: "60px"
  checkpoint-locked:
    backgroundColor: "{colors.locked-bg}"
    textColor: "{colors.locked}"
    rounded: "{rounded.sm}"
    size: "60px"
---

# Design System: FHIR 漸進式學習 — Ward Wayfinding

## Overview

**Creative North Star: "The Ward Corridor"**

This is a learning site for a medical-adjacent audience (health-IT staff, clinicians) studying the FHIR interoperability standard, built on the conceit that the site's own progress-tracking data really is FHIR — a quiz answer is a live `Observation` resource, not a decoration. The visual system treats "studying FHIR" as *walking a hospital corridor*, not climbing a game-style skill tree: a black route line runs top-to-bottom, checkpoints are square junction panels (never circles), each module is a color-coded zone band like a department sign, and the learner's access code reads like a badge issued at a counter. The system deliberately rejects the genre's usual gamified-app default (rounded pastel cards, a mascot, green/blue palette, XP and streaks) — that look was this project's own previous version, and moving away from it is a stated goal, not an accident.

Confirmed visual rejections: no mascot; no circular skill-tree nodes; no green/blue "learning app" palette; no drop-shadow/glass/gradient chrome; no full-color emoji standing in for an icon system (locked-state iconography is hand-authored flat SVG, not 🔒).

**Key Characteristics:**
- One committed accent (signage amber) carrying real informational weight — buttons, current-position highlights, wayfinding bands — never scattered as decoration.
- Ink-black + warm paper as the only other values doing real work; almost no gray-scale filler.
- Square, not round: junction panels, code blocks, buttons all use a small 3–6px radius, never a pill or circle.
- Per-module "zone" hues (teal, violet, slate, coral, blue, ochre, olive) that carry real meaning — they tag which module content or a completed lesson came from, rendered as a left-edge accent, never used as a decorative flourish disconnected from data.
- Latin/numerals in Overpass (chosen for its literal U.S. Highway Gothic wayfinding lineage); Chinese body copy in Noto Sans TC (chosen because it's genuinely common on real Taiwanese civic/transit signage) — the two together are the typographic identity, not Overpass alone, since most on-screen copy is Chinese.

## Colors

The palette is a **Committed** strategy: one saturated accent (signal amber) does real work at page scale, set against a two-value ink/paper ground. It is not a neutrals-plus-accent restrained system — amber owns headers, current-position states, and every primary action.

### Primary
- **Signal Amber** (`#F4A824`): the wayfinding accent. Used for the current/unlocked checkpoint fill, the "you are here" placard, every primary button, the top-bar's bottom rule, and the access-code label. Its darker twin **Signal Deep** (`#B87F12`) is the pressable button's bottom-edge accent (the "pressed panel" shadow).

### Neutral
- **Ink** (`#16181B`): the header bar, completed-checkpoint fill, all primary text, the corridor's route line.
- **Ink Soft** (`#4B4E52`): secondary/muted text (subtitles, labels, stat captions).
- **Warm Paper** (`#F7F4EC`): the page ground, with a faint 44px horizontal rule pattern suggesting ruled ledger/signage-panel paper.
- **Panel White** (`#FFFFFF`): cards, inputs, and the quiz question surface, sitting one step lighter than the paper ground.
- **Line** (`#D9D3C4`): borders and dividers against the warm paper.
- **Locked** (`#C7C2B7`) / **Locked Background** (`#ECE8DD`): the muted, receding state for anything not yet reachable — checkpoints, glossary entries, buttons.

### Semantic
- **OK Green** (`#2F855A` on `#E4F3EA`): correct-answer feedback and the "cleared" stamp ring. Chosen to sit outside the seven zone hues so it always reads as its own signal, never confusable with a module color.
- **Error Red** (`#C0392B` on `#FBE7E4`): wrong-answer feedback. Shares a hue family with Zone 4 (find-the-error module) by design — that module is literally about spotting errors.

### Zone accents (module identity)
- **Zone 1 — Teal** (`#0E7C7B`): 地基觀念 (module 1)
- **Zone 2 — Violet** (`#5B4B8A`): Resource 基礎 (module 2)
- **Zone 3 — Slate** (`#5C7080`): CodeableConcept (module 3, placeholder content)
- **Zone 4 — Coral** (`#C0392B`): 找碴實戰 (module 4)
- **Zone 5 — Blue** (`#2F6F8F`): Reference 積木串接 (module 5, placeholder)
- **Zone 6 — Ochre** (`#7A6A3E`): Micro-IG 概念 (module 6, placeholder)
- **Zone 7 — Olive** (`#4B5F3A`): 進階延伸 (module 7, placeholder)

### Named Rules
**The One Signal Rule.** Amber is the only color that means "act here" or "you are here." A zone color never appears on a button or a call-to-action — it only ever tags which module something belongs to (a band header, a checkpoint's neighborhood, a glossary card's left edge).

**The Earned Accent Rule.** A colored left-edge border on a list item or card is only ever a real category signal (which module a term or lesson came from), computed from data — never a static decorative default applied to every card of a given type.

## Typography

**UI Font:** Overpass (Latin/numerals), with Noto Sans TC (CJK body copy) — fallback to system PingFang TC / Microsoft JhengHei
**Mono Font:** Overpass Mono, with SFMono-Regular / Consolas / Menlo fallback

**Character:** A confident, slightly condensed humanist grotesk pairing chosen for its wayfinding lineage rather than its popularity — Overpass derives from U.S. Highway Gothic, and Noto Sans TC is a working civic-signage face in Taiwan, not a generic default reached for out of convenience.

### Hierarchy
- **Display / H1** (800 weight, 1.55rem, tight letter-spacing): page titles ("關卡地圖", "歡迎來到 FHIR 學習網").
- **Zone title** (800 weight, 1.02rem): the module name inside a zone band.
- **Body** (400 weight, 1.65 line-height): lesson prose, descriptions.
- **Eyebrow / label** (700 weight, 0.68–0.85rem, uppercase, tracked): "ACCESS CODE", "DIRECTORY", "VERIFICATION KIOSK", zone eyebrows ("第 1 週").
- **Mono / data** (Overpass Mono, 400–700 weight): access codes, timestamps, scores, question-progress counters ("第 1 / 2 題") — anything that is data rather than prose gets the monospace face, reinforcing the instrument-readout feel.

### Named Rules
**The Data-Gets-Mono Rule.** Any value that is a measurement, count, code, or timestamp renders in Overpass Mono, never the UI sans — this is how the system tells the reader "this is a real recorded value" versus "this is authored copy."

## Layout

Single-column, mobile-first, `max-width: 720px` centered container (`.page`). The corridor route is a single vertical flex column — no left/right zigzag — with a continuous solid route line (`.route::before`, 4px, ink) running behind every checkpoint in a module, interrupted only by a dashed "load-bearing" break above a locked checkpoint (visually: the solid line breaks into amber-gapped dashes for ~22px right before a locked node, suggesting that node hangs from its unfinished prerequisite rather than floating free). Between modules, a short vertical "turn" segment with an amber downward chevron (`.route-turn`) marks the zone boundary. The top bar and each module's zone band are both `position: sticky`, stacking so the currently-scrolled zone's band stays overhead like an overhead corridor sign.

The lesson/quiz surface is deliberately two states, not one long scroll: a reading screen (lesson content + a "開始測驗 →" button) and a separate quiz screen entered only after that button is pressed, at which point the single question fills the viewport with no lesson text above it and the view resets scroll to the top on every question change — the "one question owns the screen" promise is structural, not just visual.

## Elevation & Depth

Flat-by-default with one deliberate exception: buttons and checkpoints use a **pressable-panel** device instead of shadows-as-ambience. A button has a 3px solid bottom-edge accent (`--signal-deep` on primary, `--ink` on secondary) that reads as a raised physical panel; pressing it (`:active`) translates the whole element down by exactly that edge's width via `transform: translateY()` only — no border-width or other layout property animates, so the "sinks into the surface" illusion costs nothing in reflow. Checkpoints use the same logic at a coarser scale (`box-shadow: 0 3px 0 <edge-color>`, matching the state's own color).

### Named Rules
**The Press-Is-A-Transform Rule.** Every pressed/active state moves via `transform`, never by animating `width`, `height`, `padding`, `margin`, or a border's own width — the physical "give" of the pressable-panel system is achieved without a single layout-affecting animated property.

## Shapes

Square, not round. The system's one explicit break from typical "friendly learning app" softness: checkpoints, buttons, cards, code blocks, and the access-code badge all use a 3px (`--radius`) or 6px (`--radius-lg`) corner — enough to avoid a harsh right angle, never enough to read as "rounded." No circular chips or pill buttons appear anywhere; this is the single clearest signal, alongside the palette, that the system is not the genre's usual skill-tree/game-board default.

## Components

### Buttons
- **Shape:** 3px radius, never a pill.
- **Primary:** signal amber fill, ink text, 3px `--signal-deep` bottom accent, 800-weight label; used for every primary action ("開始學習", "開始測驗 →", "OK").
- **Secondary:** white fill, ink border + bottom accent, 700-weight label; used for lower-emphasis actions ("複製代碼", "結束本次學習", the "← 回到關卡地圖" back-link — which is styled identically whether it's a real `<button>` or an `<a>`).
- **Disabled:** falls to the locked palette (background `--locked-bg`, text `--locked`).

### Checkpoints (signature component)
The corridor's core device, replacing what a typical learning app would render as a circular skill-tree node. A 60×60px square panel in one of four states — **completed** (ink fill, amber checkmark), **unlocked/current** (amber fill, ink arrow, plus a hanging "你在這裡" placard above it), **locked** (muted panel, a flat single-color SVG padlock, and the dashed "load-bearing" line break above it), **coming-soon** (dashed outline, no fill, ellipsis glyph). State is never color-only: fill brightness (ink/amber/light-grey) carries the same information as hue, so the system reads correctly under low color perception.

### Zone Band
A sticky, full-width colored header (one of the seven zone hues) naming the current module and its completion count ("3 / 4"), functioning as an overhead department sign the corridor walks beneath.

### Cards / Containers
- **Corner Style:** 6px (`--radius-lg`).
- **Background:** white panel on warm paper ground.
- **Shadow Strategy:** a single soft ambient shadow plus a 1px line-colored top hairline (`--panel-shadow`) — not a hard offset shadow.
- **Border:** 1px `--line`, or 1.5px `--ink` for higher-emphasis panels (quiz question, code display).

### Inputs / Fields
- **Style:** warm-paper background, 1.5px line border, Overpass Mono type (inputs are always where a code or short data value is entered).
- **Focus:** border shifts to signal amber and background lifts to panel white.

### The Access Badge (signature component)
The entry page's post-signup state: a dark ink card with an "ACCESS CODE" mono label, the 8-character code in large tracked Overpass Mono inside a dashed-border slot (evoking a printed badge slot), and the primary/secondary actions beneath it.

### The CLEARED Stamp (signature component)
The lesson-completion celebration: a circular ok-green ring with "CLEARED" in mono type, animating in with a controlled overshoot (`cubic-bezier(0.16, 0.9, 0.32, 1.04)`) suggesting a rubber stamp striking paper and settling — deliberately restrained rather than a bouncy/elastic toy-like motion.

## Do's and Don'ts

### Do:
- **Do** keep every checkpoint and card square (3–6px radius) — this is the system's clearest departure from the gamified-learning-app genre default.
- **Do** compute zone/left-edge accent colors from real data (which module a lesson or term belongs to) — never hard-code a single color across every card of a type.
- **Do** render data values (codes, scores, timestamps, counters) in Overpass Mono, prose in the UI sans.
- **Do** author locked/interactive icon glyphs as flat, single-color inline SVG (`stroke="currentColor"`) rather than OS emoji.
- **Do** move pressed/active states with `transform` only.

### Don't:
- **Don't** introduce circular nodes, pill buttons, a mascot, or a green/blue palette — that is the specific look this system replaced.
- **Don't** use full-color emoji (🔒 ✅ ❌ etc.) as functional icons; the flat/committed material system reads a colorful OS emoji as a foreign object.
- **Don't** add a drop shadow, glass blur, or gradient as decoration — depth comes from the pressable-panel bottom-edge accent, not ambient shadow.
- **Don't** apply a zone/signal color as a card fill; it is a thin accent (band, left edge, 3–4px), never a background wash.
