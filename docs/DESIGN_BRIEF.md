# BLACK MAMBA CLAN — Design Brief

> Derived from direct visual inspection and pixel-level color sampling of the brand assets in `public/brand/` (`mainlogo.png` and `bmclogo_transparent.png`) and aligned with Sections 2, 7, and 8 of [BLACK_MAMBA_CLAN_BUILD_GUIDE.md](BLACK_MAMBA_CLAN_BUILD_GUIDE.md).

---

## 1. Logo Assets Inspected

| File | Dimensions & Format | Visual Notes | Recommended Role |
|---|---|---|---|
| `public/brand/mainlogo.png` | `640×640` PNG (`24bpp RGB`) | Full circular crest on a dark, subtly textured charcoal-black background with a soft white/silver outer ring glow, both flanking gamepad icons intact, and `EST. 2023` beneath the crest. | Reference master for hero glow treatment, OG social card (`1200×630`), and full emblem lockups. |
| `public/brand/bmclogo_transparent.png` | `600×600` PNG (`32bpp ARGB`) | Alpha-cutout version of the crest (white emblem on transparent background) without the outer glow halo. Note: minor cutout artifact on the left flank where the left gamepad icon was partially clipped during background removal. | Header/footer mark and favicon source after cleaning the left-flank artifact and producing optimized sizes in Phase 3. |

---

## 2. Shapes, Anatomy & Symbolism

The crest is a symmetrical, high-contrast circular esports badge built around an aggressive front-facing serpent head:

1. **Central Emblem — Front-Facing Black Mamba Viper Head:**
   - **Brow & Eyes:** Sharp, downward-angled triangular eyes beneath a V-notched brow ridge, conveying focus, intimidation, and predatory precision.
   - **Nostrils & Snout:** Twin teardrop nostrils centered above a broad, rounded upper jaw silhouette.
   - **Open Jaws & Fangs:** Deeply opened black jaw cavity framed by two prominent, razor-tapered upper fangs and two smaller lower fangs, plus angular cheek/jaw contours that taper sharply down to a pointed chin.
   - **Symbolism:** Speed, lethal precision ("Venomously Dominant"), and disciplined aggression—fitting a competitive eFootball Mobile clan.

2. **Framing Geometry — Concentric Dual Rings:**
   - A heavy outer circular ring and a thinner inner circular ring enclose the viper head, with the snake's brow and chin subtly kissing/anchoring to the inner ring for tension and unity.
   - Two small **gamepad/controller icons** sit at the 9 o'clock and 3 o'clock positions between the rings (intact in `mainlogo.png`), grounding the esports/mobile-gaming identity.

3. **Typography inside the Crest:**
   - **Top arc:** `BLACK MAMBA CLAN` in a wide, futuristic geometric sans-serif (flat-top/rounded-corner modular letterforms).
   - **Bottom arc:** `VENOMOUSLY DOMINANT` in the same geometric display style.
   - **Base callout (outside outer ring):** `EST. 2023` centered below the crest.

---

## 3. Measured Colors (No Invented Brand Hues)

Both `mainlogo.png` and `bmclogo_transparent.png` were sampled programmatically (`System.Drawing.Bitmap` pixel analysis across 102,400 and 14,673 non-transparent pixels respectively).

**Key finding:** Every sampled pixel in both files has **zero RGB channel deviation** (`R = G = B`, max channel difference = `0`). The BLACK MAMBA CLAN logo is **100% pure achromatic monochrome**—pure white and silver-gray luminescence on pure black and dark charcoal. No colored hues (green, gold, red, cyan, etc.) exist in the logo.

| Role in Logo | Measured Hex Values | Measurement Method | Visual Meaning |
|---|---|---|---|
| **Deep Void / Canvas** | `#000000`, `#010101`, `#020202`, `#030303` | Measured dominant background pixels in `mainlogo.png` | Absolute darkness; makes the white emblem feel carved out of shadow. |
| **Textured Charcoal Backdrop** | `#040404` – `#080808` (with faint `#101010`–`#202020` grain) | Measured subtle surface noise across `mainlogo.png` background | Tactile matte-black depth rather than flat digital black. |
| **Outer Ring Glow / Halo** | `#202020`, `#303030`, `#404040`, `#505050`, `#606060` → `#A0A0A0`, `#C0C0C0`, `#E0E0E0` | Measured anti-aliased and radial-glow mid-tone buckets in `mainlogo.png` | Soft silver-white illumination radiating from the outer ring. |
| **Crest Foreground (Viper, Rings, Text)** | `#FFFFFF` (with `#F6F6F6` – `#FEFEFE` edge anti-aliasing) | Measured dominant foreground pixels in both `mainlogo.png` and `bmclogo_transparent.png` | Razor-sharp stark white authority, clarity, and contrast. |

> **Note on Section 7 Provisional Tokens:** Section 7 of the build guide provisionally used slightly cool-tinted darks (`#0B0C0E`, `#111317`, `#171A1F`) and a cool silver glow (`rgba(220,226,235,0.35)`, accent `#E8ECF2`). Because the real logo is strictly neutral monochrome (`R = G = B`), Phase 3 should align `--accent` and `--glow` directly to neutral white/silver (and decide whether surfaces stay neutral charcoal `#0A0A0B`–`#18181A` or retain the faint cool-slate depth `#0B0C0E`–`#171A1F`). Semantic status colors (`--danger`, `--success`) remain functional UI-only tokens as defined in Section 7 and are not derived from the logo.

---

## 4. Visual Language & System Translation

The logo's anatomy directly dictates the site's visual system:

1. **Monochrome Dominance ("Black Space, Silver-White Steel")**
   - The entire site stays dark-mode only (`--bg` near `#050506`), using subtle charcoal elevation steps (`#0B0C0E` / `#111317` / `#171A1F` or pure neutral equivalents) and crisp `1px` hairline borders (`#23272E` / `#262629`) so white typography and player photography pop like the crest.
   - No decorative neon colors. Pure monochrome restraint gives the site a pro-esports / luxury-kit authority.

2. **Glow Discipline (Halo Motif)**
   - Just as `mainlogo.png` radiates a soft white/silver halo only around the circular crest, `--glow` (`rgba(255, 255, 255, 0.28)` or provisional `rgba(220, 226, 235, 0.35)`) is reserved strictly for:
     - The hero emblem backdrop
     - Featured spotlight cards (e.g., Gamer of the Month, top leader, featured trophy)
     - Interactive `:focus-visible` rings and card hover elevation
   - Never apply glow behind body copy or dense tables.

3. **Fang-Inspired Angles & Precision Cuts**
   - The viper's sharp brow, pointed chin, and tapered fangs translate into **45° angled corner cuts** (`clip-path` chamfers on primary buttons, stat tiles, featured cards, and section index tags) paired with thin `1px` top-edge highlights (`inset 0 1px 0 rgba(255,255,255,0.08)`).
   - Keep chamfer sizes subtle (`8px–12px`) so cards remain clean and legible on `360px` mobile screens.

4. **Tactile Matte Texture (Background Treatment)**
   - Mirror the faint matte noise of `mainlogo.png` with a lightweight CSS radial top-center glow + ultra-faint static grain/grid overlay in one reusable global background component (zero heavy blur filters, zero video, mobile-safe).

5. **Concentric Ring & Crest Motifs**
   - Use circular `1px` avatar frames with subtle double-ring hover states for player/leader portraits, echoing the dual concentric rings of the clan crest.
   - Use thin horizontal rule lines with monospace section index numbers (`01 //`, `02 //`) to mirror the precision spacing of `EST. 2023` and the ring typography.

6. **Typography Pairing**
   - The crest's wide geometric display lettering pairs with `Barlow Condensed` (700/800, uppercase, wide letter-spacing) for sharp, commanding headers and stat numbers, `Inter` for clean mobile readability in bios/forms, and `JetBrains Mono` for stats, formation tags, and metadata (`EST. 2023` vibe).

---

## 5. Proposed Brand Tokens (Pre-Phase 3 Reference)

> Final CSS variables will be locked and contrast-verified (`4.5:1+`) in Phase 3 (`app/globals.css`).

| Token | Proposed Value (Logo-Aligned) | Source / Justification |
|---|---|---|
| `--bg` | `#050506` | Matches `#000000`–`#080808` canvas of `mainlogo.png` without pure-black OLED smearing |
| `--surface-1` | `#0B0B0C` (or guide `#0B0C0E`) | Matches dark charcoal grain of `mainlogo.png` |
| `--surface-2` | `#121214` (or guide `#111317`) | Elevated card surface |
| `--surface-3` | `#1A1A1D` (or guide `#171A1F`) | Hover / raised surface |
| `--border` | `#26262A` (or guide `#23272E`) | Hairline separation |
| `--white` | `#F5F6F7` / `#FFFFFF` | Matches `#FFFFFF` crest foreground (softened slightly to `#F5F6F7` for comfortable reading) |
| `--silver` | `#C9CDD2` / `#C8C8C8` | Matches `#C0C0C0`–`#D0D0D0` crest halo mid-tones |
| `--muted` | `#8A8F98` (verify AA `4.5:1` in Phase 3) | Tertiary labels; derived from mid-gray halo tones (`#707070`–`#909090`), tuned for WCAG AA |
| `--accent` | `#FFFFFF` (or `#F0F0F0`) | Pure white highlight directly from the crest |
| `--glow` | `rgba(255, 255, 255, 0.28)` | Neutral white/silver halo matching `mainlogo.png` outer ring glow |
| `--danger` / `--success` | `#E5484D` / `#30A46C` | Functional UI validation/status states only (from Build Guide Section 7; not in logo) |

---

## 6. Final Tokens (Locked in Phase 3)

Locked in [app/globals.css](file:///c:/Users/rdtam/blackmambaclan/app/globals.css) and mapped to Tailwind v4 `@theme inline`, derived directly from the pure neutral monochrome palette of `public/brand/mainlogo.png`:

| Token | Final Value | Role | WCAG 2.2 AA Contrast vs `--bg` (`#050506`) / `--surface-3` (`#19191c`) |
|---|---|---|---|
| `--bg` | `#050506` | Page background | — |
| `--surface-1` | `#0b0b0c` | Raised sections | — |
| `--surface-2` | `#121214` | Cards & panels | — |
| `--surface-3` | `#19191c` | Hover / elevated surfaces | — |
| `--border` | `#26262a` | Hairline dividers | — |
| `--border-strong` | `#3a3a40` | Focus / elevated borders | — |
| `--white` | `#f5f6f7` | Primary text | `18.83:1` / `16.21:1` |
| `--silver` | `#c8cacc` | Secondary text, icons | `12.39:1` / `10.67:1` |
| `--muted` | `#8d9299` | Tertiary labels | `6.50:1` / `5.60:1` |
| `--accent` | `#ffffff` | Crest white highlight | `20.37:1` / `17.54:1` |
| `--on-accent` | `#050506` | Primary button foreground | `18.83:1` on `#f5f6f7` |
| `--glow` | `rgba(255, 255, 255, 0.28)` | Hero, featured cards, focus/hover | — |
| `--danger` | `#f05a5f` | Error states only | `6.14:1` / `5.29:1` |
| `--success` | `#30a46c` | Success states only | `6.45:1` / `5.56:1` |

**Optimized Brand Assets Generated (Phase 3):**
- `public/brand/logo-header.png` (`128×128` transparent mark extracted from `mainlogo.png` with both gamepad icons intact)
- `public/brand/og-image.png` (`1200×630` Open Graph card on `#050506` with subtle silver halo)
- `app/icon.png` (`64×64`), `app/apple-icon.png` (`180×180`), and `app/favicon.ico` (`48×48`) wired in `app/layout.tsx` metadata.
