---
name: Sorveteria artesanal
description: A one-page ice-cream counter whose every surface takes the colour of the chosen flavour.
colors:
  flavor-field: "#C57B96"
  flavor-cream: "#F4BACB"
  flavor-syrup: "#D8436B"
  flavor-syrup-deep: "#9C1A3E"
  accent: "#8E1B3A"
  accent-ink: "#FFFFFF"
  chip: "#F8CDD9"
  chip-ink: "#6E1E32"
  line: "#6E1E32"
  ink: "#4F1124"
  deep: "#5A1428"
  muted: "#864055"
  pastel: "#FBE4EB"
  cream-white: "#FFF9FA"
typography:
  wordmark:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15cqw"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 1.2rem + 3.6vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  title-offer:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.45rem, 1rem + 1.9vw, 2.4rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  band:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.15rem, 0.9rem + 1.1vw, 1.9rem)"
    fontWeight: 600
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
  body-lead:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  tag:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1rem
    letterSpacing: "0.06em"
  logo:
    fontFamily: "Pacifico, 'Brush Script MT', cursive"
rounded:
  pill: "9999px"
  field: "1rem"
  card: "2rem"
  panel: "2.5rem"
  banner: "3rem"
  arch-top: "50cqw"
spacing:
  gutter: "20px"
  gutter-sm: "32px"
  section-y: "80px"
  section-y-lg: "112px"
  container: "1280px"
components:
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
    height: "48px"
    padding: "0 28px"
  button-send:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.pill}"
    height: "56px"
    padding: "0 24px"
  button-chip-round:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.chip-ink}"
    rounded: "{rounded.pill}"
    size: "44px"
  chip-flavor:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.chip-ink}"
    rounded: "{rounded.pill}"
    height: "48px"
    padding: "4px 16px 4px 4px"
  chip-ingredient:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.chip-ink}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  tag-example:
    textColor: "{colors.deep}"
    typography: "{typography.tag}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  card-flavor:
    backgroundColor: "{colors.flavor-field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  card-review:
    backgroundColor: "{colors.cream-white}"
    textColor: "{colors.deep}"
    rounded: "{rounded.card}"
    padding: "28px"
  input-field:
    backgroundColor: "{colors.cream-white}"
    textColor: "{colors.deep}"
    rounded: "{rounded.field}"
    padding: "12px 16px"
  nav-pill:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.chip-ink}"
    rounded: "{rounded.pill}"
    padding: "10px 24px"
---

# Design System: Sorveteria artesanal

## Overview

**Creative North Star: "The Counter That Takes Your Flavour"**

The page is a flat, sunny ice-cream counter. One flavour is always chosen, and its colour set runs every surface at once: the hero field, the accent pills, the chips, the section text, the sprinkles, the footer's syrup. Choosing a flavour anywhere (hero picker, catalogue card, search) rewrites eighteen custom properties at the page root and everything crossfades over 700 ms. Flavour cards, combo slots and review cards re-declare the same properties locally, so each always shows its own flavour inside a page coloured by the chosen one.

The material is cream and syrup, drawn flat: cream drips hang off section edges, syrup puddles sit under cut-out cone photos, syrup waves close the page, rounded sprinkles scatter at the margins. No gradients on surfaces, no glass, no texture: colour fields, soft tinted shadows and round geometry. Density is relaxed and food-first; the real cone photos are the heroes of every block they appear in.

The world was pinned by the owner's own hero and extended down the page under their binding rule: rounded shapes, a creamy look, subtle sprinkles, clean type, colour that follows the selected flavour or alternates between cream white and the flavour's pastel.

**Key Characteristics:**
- Four flavour colour sets (morango, chocolate, menta, manga) swapped as CSS custom properties; morango is the opening set.
- Sections alternate cream white and the flavour pastel; text sits in the flavour's deep tone.
- Arches: tops rounded with half the container width (50cqw), bottoms with a fixed radius.
- Cut-out cone photos always stand in an SVG syrup puddle.
- Seams between sections are cream or pastel hanging drips, a syrup seam wave, or the footer's moving syrup waves.
- Everything interactive is a pill or a circle.
- Outfit semibold carries all text; Pacifico appears only in the logo.

## Colors

Flat flavour fields with a candy-saturated syrup, a darker accent for action, and a pale pastel and cream white for reading surfaces. The frontmatter values are the opening morango set; every role below is re-declared per flavour.

### Primary
- **Flavour Field** (flavor-field): the hero background, flavour card and combo banner fill, location pane. The colour the visitor "chose".
- **Syrup** (flavor-syrup) and **Deep Syrup** (flavor-syrup-deep): hero drips, puddles, the back footer wave, combo counter dots; deep syrup also tints the hero text shadow.
- **Flavour Cream** (flavor-cream): drip highlights and the translucent fill of empty combo slots.

### Secondary
- **Accent** (accent) on **Accent Ink** (accent-ink): the only action colour. Primary pills, the marquee band, the cart badge, the selected delivery mode.

### Neutral
- **Cream White** (cream-white): the fixed light surface for cream sections, review cards, inputs and the photo arch frame. Never flavour-tinted.
- **Pastel** (pastel): alternate section ground, footer text, footer WhatsApp pill.
- **Deep** (deep): section text, footer ground, front footer wave.
- **Muted** (muted): lead paragraphs, secondary lines, captions.
- **Ink** (ink): text on the flavour field.
- **Chip** (chip) on **Chip Ink** (chip-ink): round buttons, nav pill, ingredient chips, review card footers.
- **Line** (line): the 1.5px border on chips, steppers and inputs; the active picker ring.

### Flavour sets
| Role | Morango | Chocolate | Menta | Manga |
|---|---|---|---|---|
| field | #C57B96 | #5C3A2E | #68A691 | #E59A3C |
| syrup | #D8436B | #3E2117 | #8ED3B3 | #FFC21A |
| accent / ink | #8E1B3A / #FFFFFF | #D4A24C / #2A160E | #3B2A22 / #FFFFFF | #C4521A / #FFFFFF |
| chip / ink | #F8CDD9 / #6E1E32 | #F3E2C8 / #4A2B20 | #E2F4EB / #2B1D17 | #FFE7B8 / #6B2A08 |
| line | #6E1E32 | #D4A24C | #3B2A22 | #B4470F |
| ink | #4F1124 | #F6E3C6 | #2B1D17 | #57200A |
| deep / muted | #5A1428 / #864055 | #3B2119 / #6E4A3A | #2B1D17 / #5E4A3F | #57200A / #85401A |
| pastel | #FBE4EB | #F3E7DA | #E3F3EA | #FFEFD5 |

### Named Rules
**The Flavour Thread Rule.** Any colour that is not cream white comes from the chosen flavour's set through a custom property. A new surface reads `var(--bg)`, `var(--accent)`, `var(--deep)` and so on; it never hard-codes one flavour's hex.

**The Light-Field Ink Rule.** On light fields (menta, manga) hero support text and accents switch to the dark ink, because white falls under 3:1 there. Each flavour set carries its own ink, kicker and accent for this reason; never assume white text on the field.

**The Two-Ground Rule.** Below the hero, section grounds are only cream white or the flavour pastel, alternating; the flavour field appears inside them as cards, banners and panels.

## Typography

**Display and Body Font:** Outfit (with ui-sans-serif, system-ui)
**Logo Font:** Pacifico (with Brush Script MT, cursive)

**Character:** One round geometric sans in semibold does the shouting and the reading; the script lives only in the logo, like a shop sign.

### Hierarchy
- **Wordmark** (600, 15cqw of the hero stage, line-height 1, -0.02em): the giant white "ICE CREAM" behind the cone, its middle letters masked translucent. Hero only.
- **Headline** (600, clamp(2.1rem, 1.2rem + 3.6vw, 4.25rem), 1.04, -0.025em): every section title, balanced, held to 13 to 16ch.
- **Offer title** (600, clamp(1.45rem, 1rem + 1.9vw, 2.4rem), 1.12): the combo's offer line.
- **Band** (600, clamp(1.15rem, 0.9rem + 1.1vw, 1.9rem)): the marquee claims.
- **Title** (600, 1.25rem to 1.6rem, tight): card and reason titles. Prices sit at 1.5rem to 2.25rem semibold with tabular figures.
- **Body lead** (400, 1.125rem, 1.625, max 46ch, muted): the paragraph beside each section title.
- **Body** (400, 1rem, 1.625, max 44ch).
- **Label** (600, 0.875rem): buttons, chips, form labels.
- **Tag** (600, 11px, 0.06em, uppercase, dashed pill): only the "Exemplo" marker on example data.

### Named Rules
**The One Weight Rule.** Outfit 600 for anything that must be seen, 400 or 500 for reading. No bold display, no light display.

**The Sign-Only Script Rule.** Pacifico is the logo and nothing else.

## Layout

A centred container of 1280px with 20px gutters (32px from 640px up). Sections breathe at 80px vertical padding, 112px from 1024px. Section openings vary: title left with the lead bottom-aligned right (catalogue), title over a two-column split with the photo first on desktop (why us), a rounded banner set inside a cream section (combo), a centred stacked opening (testimonials), a two-pane 5:7 panel (hours and order). Grids step 1 → 2 → 4 columns for flavour and review cards; review cards are staggered (every second one drops 56px) and tilted ±1 to 2.2°.

The hero has two layouts: a stage layout from 960px wide at 5:4 or wider, with all lettering sized in cqw of the stage so the composition scales as one picture; and a stacked layout below that. Layering is fixed: field and drips z-0, wordmark z-10, cone z-20, interface z-30. The marquee band starts at the hero's bottom edge.

Sprinkles scatter only in the outer 4% of each side of a section, so content columns stay clean.

## Elevation & Depth

Depth is soft and tinted, never grey and never hard-edged. Panels and cards float on long, negatively spread shadows tinted with a dark wine (rgba(40,10,20)); action pills glow in their own accent colour. Pills also carry a glossy inset: a 1px white highlight on top and a 2px dark lip at the bottom.

### Shadow Vocabulary
- **Float** (`0 22px 44px -32px rgba(40,10,20,.55)`): flavour cards, review cards at rest.
- **Panel** (`0 34px 64px -44px rgba(40,10,20,.55)`): the photo arch and the hours/order panel.
- **Banner** (`0 40px 70px -48px rgba(40,10,20,.7)`): the combo banner.
- **Accent glow** (`0 14px 30px -12px var(--accent)`, plus `inset 0 1px 0 rgba(255,255,255,.3), inset 0 -2px 0 rgba(0,0,0,.14)`): accent pills.
- **Selected ring** (`0 0 0 4px #FFF9FA, 0 0 0 7px var(--accent)`): the selected flavour card.

### Named Rules
**The Syrup-Lit Rule.** Shadows are tinted, long and soft; a glow takes the colour of the thing that casts it.

## Shapes

Everything is round. Interactive controls are pills or circles. Containers step through 1rem (fields), 1.4 to 1.5rem (inner footers, image wells), 2rem (cards), 2.5rem (panels) and 3rem (the combo banner). The signature silhouette is the arch: top corners of 50cqw over bottom corners of 1.25 to 3rem, used on flavour cards (from 640px), combo slots and the photo frame (from 1024px). Borders are 1.5px solid in the flavour line on chips, steppers and inputs; dashed borders mean "not yet": empty combo slots, the disabled combo button and the Exemplo tag. Drips are capsules hanging from a straight edge (rounded bottoms only).

## Components

### Buttons
- **Shape:** full pill (9999px).
- **Accent pill:** accent on accent ink, 48px high (56px for the send-by-WhatsApp action), semibold, accent glow plus glossy inset. Hover lifts 1 to 2px; press scales to 0.96 to 0.98. The hero "Pedir agora" alone also carries a moving shine sweep.
- **Round chip button:** 44px circle in chip and chip ink with a 1.5px line border; hover scales 1.08.
- **Outline pill:** transparent with a 1.5px currentColor border ("Sortear sabores", marquee pause).
- **Focus:** a 2px ring with a 2px offset; dark ring on cream, flavour ink on the field, pastel in the footer.

### Chips
- **Ingredient chip:** chip on chip ink, 4px by 10px, 12px semibold, no border.
- **Flavour chip:** 48px pill in the flavour's own chip colour with a 1.5px line border and a 38px round cone thumbnail at the left.
- **Exemplo tag:** dashed currentColor pill, 11px uppercase semibold. It marks every example price, hours block and review; real reviews swap it for a chip-coloured "Compra Verificada" badge.

### Cards / Containers
- **Flavour card:** flavour field with ink text, arch-topped from 640px (2rem corners on phones, image beside text), a cone standing in its puddle, ingredient chips, price with tag, full-width accent pill. Selected lifts 8px with the selected ring.
- **Review card:** cream white, 2rem corners, a small cone perched on the top-right edge, a chip-coloured footer holding the initials avatar.
- **Panels:** 2.5rem corners, overflow hidden; flavour field on one pane, cream white on the other.

### Inputs / Fields
- **Style:** cream white, 1.5px line border, 1rem corners, 12px by 16px, accent caret, muted placeholder.
- **Focus:** a 2px accent ring.
- **Error:** a semibold message in #A0181E under the field.

### Navigation
- A chip-coloured pill holding four links at 15px; the active link sits on a white pill that slides between links on a spring. The header bar is transparent over the hero and turns solid on scroll; icon buttons (search, favourite, bag) are 44 to 48px chip circles with an accent count badge. Below the stage breakpoint the links fold into a menu sheet of rounded rows.

### Cone in a puddle (signature)
A cut-out cone photo, aspect 0.6, transform origin at 92% height, standing between a back and a front SVG puddle so the cone sinks into syrup. It lands with the hero spring (rotate -15° to 0, scale 0.8 to 1). A vector cone replaces the photo if it fails to load.

### Scoop badge
A 72px flavour-field scoop with three hanging drips and a white gloss, holding a 28px line icon in ink. Used for the process claims.

### Seams
Hanging drips (cream white or pastel capsules, 22 to 42px wide, 30 to 90px long, fewer and shorter on phones) grow down from a section's top edge; a syrup seam wave edges the testimonials; two syrup waves (syrup behind, deep in front) slide in opposite directions on 22 s and 15 s loops above the footer.

### Motion
- **Cone spring:** stiffness 200, damping 15; rotate -15° to 0, scale 0.8 to 1. Every cone entrance.
- **Reveal:** cubic-bezier(0.16, 1, 0.3, 1), 0.9 to 1.25 s, from visible defaults (opacity 0.35 to 0.5, never 0): titles rise 26px, cards rise 56px, reason rows slide 40px, the photo opens from an inset clip-path, reviews rotate into their tilt on a softer spring (120/15).
- **Colour:** 700 ms ease on background, text, border and shadow when the flavour changes.
- **Loops:** below the hero only the marquee (46px/s, pausable, paused off-screen) and the footer waves move continuously.
- **Reduced motion:** transforms and loops off; the marquee becomes a wrapped static list; short fades remain.

## Do's and Don'ts

### Do:
- **Do** read every flavour colour through the custom properties, and re-declare them on any element that must show its own flavour.
- **Do** alternate cream white (#FFF9FA) and the flavour pastel for section grounds, with text in the flavour's deep tone.
- **Do** stand every cone photo in its syrup puddle and land it with the hero spring.
- **Do** make every control a pill or a circle, with the 1.5px line border on chip-coloured ones.
- **Do** mark every example fact with the dashed Exemplo tag.
- **Do** start reveals from a visible state and use the exponential ease-out.
- **Do** keep sprinkles in the outer margins of a section.

### Don't:
- **Don't** hard-code one flavour's hex on a surface that should follow the chosen flavour.
- **Don't** use Pacifico outside the logo.
- **Don't** add continuous motion below the hero beyond the marquee and the footer waves.
- **Don't** put white support text on the menta or manga fields; use the set's ink.
- **Don't** use grey or hard-offset shadows; shadows are wine-tinted and soft, glows take the accent.
- **Don't** set small uppercase labels above section titles; the hero's two lettering lines belong to the ICE CREAM composition only.
- **Don't** show "Compra Verificada" on a review that is not real.
