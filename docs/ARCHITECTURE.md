# Christmas Wonderland
## Complete Architecture, Project Specification & Development Roadmap

**Project Name:** Christmas Wonderland  
**Project Type:** Interactive, Shared Christmas Web Experience  
**Target Event:** Christmas 2026  
**Website Opening:** December 15, 2026 (`00:00 UTC`)  
**Christmas Celebration:** December 25, 2026 (`00:00 UTC`)  
**Gift Opening Period:** December 26, 2026 – January 1, 2027  
**Event Closing:** January 2, 2027, at `00:00 UTC`  
**Hosting Platform:** Cloudflare (Workers + Static Assets + D1 + Turnstile)  
**Primary Language:** English (with i18n & RTL-ready layout for Persian)  
**Visual Style:** 2.5D Isometric  
**Main Concept:** One tree, many wishes, one shared Christmas experience.

---

# 1. Project Overview

Christmas Wonderland is an interactive Christmas-themed website that allows people from different countries to participate in one shared magical Christmas experience.

The website presents a beautiful snowy world containing:

- A decorated Christmas tree.
- A friendly animated snowman.
- Colorful gift boxes.
- Continuous snowfall.
- A dynamic sky.
- Daytime, sunset, twilight, and nighttime environments.
- Christmas lights and decorations.
- Occasional aurora borealis.
- Santa Claus, his sleigh, and reindeer.
- A Christmas countdown.
- Background Christmas music.

Visitors can explore the world, choose a gift box, and leave a Christmas wish.

Every successfully submitted wish becomes a gift placed underneath the same shared Christmas tree.

On December 25, the world celebrates Christmas with fireworks, animated stars spelling "Merry Christmas", and a dancing snowman.

Starting December 26, visitors can return to the website, open one gift belonging to another visitor, and discover the wish hidden inside it.

The main concept is to connect people through anonymous Christmas wishes.

**One tree. Many wishes. A little Christmas magic.**

---

# 2. Main Project Objectives

The project aims to:

1. Create a visually attractive and immersive Christmas environment.
2. Provide an interactive experience rather than a conventional website.
3. Allow visitors to share one Christmas wish.
4. Build a shared collection of gift boxes underneath one Christmas tree.
5. Allow visitors to discover another person's wish after Christmas.
6. Synchronize important Christmas events globally.
7. Adapt the visual environment to each visitor's local time.
8. Encourage visitors to return after Christmas.
9. Provide a safe environment by preventing profanity and inappropriate wishes.
10. Build a responsive website that works on desktop and mobile devices.

The website should be simple to understand and enjoyable to explore.

---

# 3. Target Audience

Christmas Wonderland is intended for an international audience.

The website should support:

- Desktop computers.
- Laptops.
- Tablets.
- Mobile phones.

The initial interface language will be English.

**Approved Localization Architecture:**
- All UI copy is externalized into structured JSON dictionaries starting with `src/locales/en.json`.
- Tailwind CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`) are used from day one so Persian (`fa.json`, RTL) and other languages can be added cleanly later without CSS refactoring.
- No conventional account registration is required; visitors participate anonymously.

---

# 4. Visual Design and Art Direction

## 4.1. Visual Style

The website will use a **2.5D Isometric** visual style.

The environment should look like a small three-dimensional Christmas world while being rendered primarily with optimized 2D artwork, sprites, layers, and particle effects.

The design should feel:

- Magical.
- Cozy.
- Peaceful.
- Festive.
- Interactive.
- Visually consistent.

The world should not resemble a conventional flat website with Christmas decorations.

## 4.2. Approved Single-Palette Asset Architecture

Instead of creating four duplicate, heavy static art sets for Daytime, Sunset, Twilight, and Nighttime:
- Core world sprites (tree, snowman, snowy ground, decorations, and 6–8 gift box styles) are authored in a **single clean neutral-lit palette**.
- Environmental mood shifts are rendered dynamically in **PixiJS** using `ColorMatrixFilter` / layer tinting, a procedural gradient sky, and additive glow sprites (lights, moon, stars, aurora).
- This guarantees continuous, smooth transitions while keeping initial asset download fast on mobile networks.

## 4.3. Main Environment

The environment will include:

- Snow-covered ground.
- A large decorated Christmas tree.
- A friendly snowman.
- Multiple wrapped gift boxes.
- Christmas decorations.
- Glowing lights.
- Trees and environmental details.
- A dynamic sky.
- Clouds, sun, moon, and stars.
- Ambient visual effects.

The Christmas tree must remain the visual center of the environment.

The snowman and gift boxes should be positioned near the tree.

The environment must adapt to different screen sizes without losing its composition.

---

# 5. Dynamic Day and Night System

One of the most important features is a dynamic environment that changes according to the visitor's local time.

Every visitor should see the world according to their own local environment.

For example:

- A visitor in Tehran may see daytime.
- A visitor in London may see sunset.
- A visitor in Tokyo may see nighttime.

All three visitors can be viewing the same shared Christmas tree and gifts while experiencing different sky conditions.

The local day and night system must be independent of the global Christmas countdown.

## 5.1. Four Environmental States

### State 1: Daytime

Visual characteristics:
- Blue sky.
- Bright sunlight.
- Moving white clouds.
- Natural snow illumination.
- Soft environmental shadows.

Animations:
- The sun moves gradually across the sky.
- Clouds move slowly.
- Small birds occasionally fly across the background.
- The snowman occasionally blinks and performs subtle idle animations.
- Christmas tree lights remain visible but are less prominent.

Countdown appearance: Inside a soft white cloud — *"Christmas is getting closer!"*

### State 2: Sunset

Visual characteristics:
- Orange, pink, and purple sky.
- Warm sunlight.
- Longer environmental shadows.
- Golden lighting on the snow.

Animations:
- The sun gradually approaches the horizon.
- The sky transitions through warm colors.
- Christmas lights become more noticeable.
- The snowman and environmental objects receive warm lighting.

Countdown appearance: Inside a glowing cloud with golden and orange lighting — *"The magic is almost here..."*

### State 3: Twilight / Dusk

Visual characteristics:
- Deep blue and purple sky.
- First visible stars.
- Moon gradually appearing.
- Cooler environmental lighting.

Animations:
- The moon slowly appears.
- Stars become visible one by one.
- Christmas tree lights become brighter.
- The aurora may occasionally appear.
- The environment gradually transitions into nighttime.

Countdown appearance: Inside a glowing crescent moon or magical glass-like element — *"A little more Christmas magic..."*

### State 4: Nighttime

Visual characteristics:
- Deep blue or navy sky.
- Moon.
- Stars.
- Glowing Christmas lights.
- Cool moonlight on the snow.

Animations:
- Stars occasionally twinkle.
- Shooting stars occasionally cross the sky.
- Aurora borealis may appear.
- Santa's sleigh may occasionally cross the sky.
- Christmas lights glow more prominently.

Countdown appearance: Between glowing stars — *"The stars are counting down to Christmas!"*

## 5.2. Local Time Detection

The system uses:
- Browser timezone via `Intl.DateTimeFormat`.
- Visitor local date and time.
- Optional sunrise/sunset calculation when browser geolocation coordinates are granted.

Geolocation is strictly **optional**. If denied or unavailable, fallback uses the visitor's local clock and configurable local-time ranges without blocking access.

## 5.3. Smooth Transitions

Environmental transitions interpolate smoothly across:
- Sky gradient colors.
- `ColorMatrixFilter` / ambient tinting.
- Sun and moon arcs.
- Cloud visibility.
- Star appearance and disappearance.
- Christmas light additive glow intensity.

## 5.4. Day and Night Architecture

Central controller: `DayNightController`

Responsibilities:
- Detect local time and browser timezone.
- Obtain optional geographic coordinates.
- Calculate sunrise and sunset.
- Determine the current environmental state and interpolation progress.
- Notify environment and UI components about state changes.

Other components consume the state from `DayNightController` rather than implementing independent time logic.

---

# 6. Global Christmas Event Clock

The local day and night system is completely independent of the global event clock.

The global event clock uses **UTC**:

| Event | UTC Timestamp |
|---|---|
| Website opens | `2026-12-15 00:00 UTC` |
| Wish submission closes | `2026-12-25 00:00 UTC` |
| Christmas celebration begins | `2026-12-25 00:00 UTC` |
| Gift opening begins | `2026-12-26 00:00 UTC` |
| Gift opening ends | `2027-01-02 00:00 UTC` |

All server-side event validation uses UTC timestamps as the single source of truth. The visitor's local timezone or device clock must never change the global event schedule.

## 6.1. Global Countdown

- Displays Days, Hours, Minutes, and Seconds remaining until `2026-12-25 00:00 UTC`.
- Identical for every visitor worldwide at any instant.
- Frontend calibrates its clock offset from server-provided UTC timestamps via `GET /api/world` and `GET /api/countdown`.
- Visual container adapts to the visitor's local environmental state.

---

# 7. Main Christmas Tree & Scalable Gift Showcase

The Christmas tree is the visual centerpiece:
- Large decorated tree with ornaments, glowing lights, topper star, subtle sway, and local-time lighting intensity.
- Displays the **live total counter** of approved wishes and unopened gifts beneath the tree.

**Approved Gift Display Scalability Architecture:**
- All approved wishes and gifts are persisted in Cloudflare D1.
- To prevent visual clutter and preserve mobile FPS at scale, the scene renders up to **32 curated isometric gift slots** neatly arranged beneath the tree, populated from real unopened gifts in D1.
- When total unopened gifts exceed 32, a **"Shuffle / Explore more gifts"** control lets visitors cycle through other unopened gifts in the shared pool.
- **Own Gift Visibility:** After submitting a wish, the visitor's own gift animates under the tree and remains visible to them with a subtle golden `"Your Wish"` glow/badge (while remaining locked against self-opening).
- When any gift is opened globally, it disappears from the shared pool.

---

# 8. Snowman Character

Requirements:
- Friendly appearance with blinking and idle animations.
- Holds a wooden sign displaying: **"Choose a gift box"**
- During `CHRISTMAS_CELEBRATION` (Dec 25), drops/puts down the sign and performs a happy dancing animation.
- Subtle animation variations according to the local environmental state.

---

# 9. Environmental Animations

## 9.1. Snowfall
- Continuous multi-depth snowflake layers with varied sizes, falling speeds, and horizontal drift.

## 9.2. Christmas Tree Lights
- Natural flicker and glow; brightness increases during sunset, twilight, and night.

## 9.3. Aurora Borealis
- Occasional green, blue, and purple flowing ribbons in the nighttime sky; gradual fade-in/out; non-permanent and non-intrusive.

## 9.4. Santa Claus and Reindeer
- Occasional randomized silhouette of Santa, sleigh, and reindeer crossing the twilight/night sky via optimized sprite sheets.

## 9.5. Shooting Stars
- Subtle, brief nighttime shooting stars.

## 9.6. Ambient Animation & Performance Management
- Decorative animations are randomized per visitor and do not need cross-user synchronization.
- Pause animation loops when the page is hidden (`document.hidden`).
- Adaptive particle counts on weaker devices and optional simplified visual mode.
- Full support for `prefers-reduced-motion`.

---

# 10. Background Music

Required controls:
- Play / Pause
- Mute / Unmute
- Volume adjustment
- Track switcher

Rules & Technical Requirements:
- Initial entry screen: **"Enter the Wonderland"**.
- **Approved iOS/Safari Audio Unlock:** `audio.play()` must execute **synchronously inside the click handler** of `"Enter the Wonderland"` (before any `await` or API call) so mobile browsers permit playback.
- Never automatically restart music after the visitor intentionally pauses or mutes it.
- Use only original, public-domain, or properly licensed compressed audio tracks (`ambient/` and `celebration/`).

---

# 11. Visitor Journey

## Step 1: Enter the Wonderland
- Headline: **"Welcome to Christmas Wonderland"**
- Supporting text: *"A little world of snow, wishes, and Christmas magic."*
- Button: **"Enter the Wonderland"** (loads environment, begins experience, synchronously unlocks music).

## Step 2: Explore the Environment
- Visitors observe the tree, snowman (with sign), falling snow, gift boxes, dynamic sky, and countdown.

## Step 3: Choose a Gift Box
- During `PRE_CHRISTMAS`, clicking a gift box slightly blurs the background and opens a parchment-style form.

## Step 4: Write a Wish
- **Your First Name** (`2–30` chars) — *"You don't need to use your full name. Just your first name is enough."*
- **Your Christmas Wish** (`5–350` chars) — no unnecessary personal data collected.

## Step 5: Wish Moderation
- Frontend preliminary validation + authoritative backend `WishModerationService` validation before signing.

## Step 6: Leave Your Signature
- Bottom action: **"Leave Your Signature"** (no conventional Submit button).
- On click: frontend pre-check → Turnstile + backend validation → if approved, animated signature plays, wish + gift are saved atomically in D1, gift animates beneath the tree with `"Your Wish"` glow, and confirmation appears: *"Your wish is now resting beneath the Christmas tree."*
- If rejected: signature animation does not execute, no records are created, and a polite error message appears.

## Step 7: Return After Christmas
- Starting December 26, visitors return to open one gift belonging to someone else and read the hidden wish.

---

# 12. Wish Submission Rules (Backend-Enforced)

1. Each visitor can submit only **one wish** and select **one gift style**.
2. First name (`2–30` chars) and wish text (`5–350` chars) are required.
3. Wish text and display name must pass `WishModerationService`.
4. Wish submission is allowed only during `PRE_CHRISTMAS` (`2026-12-15 00:00 UTC` – `2026-12-25 00:00 UTC`).
5. Wish and gift creation execute atomically via D1 `db.batch()`.
6. Invalid or duplicate requests are rejected.

---

# 13. Profanity Detection and Wish Moderation (`WishModerationService`)

Mandatory security and content-safety module enforced independently on Cloudflare Workers before any D1 write.

## 13.1. Profanity Dictionaries
Three independently maintained JSON dictionaries:
- `persian-profanity.json`
- `english-profanity.json`
- `finglish-profanity.json` (Persian written in Latin script)

## 13.2. Text Normalization (`normalizeText.ts`)
Runs on a moderation copy while preserving the original approved text:
- Unifies Arabic and Persian variants (`ي -> ی`, `ك -> ک`, `ة -> ه`).
- Strips zero-width non-joiners (`\u200c`), zero-width characters, and tatweel (`ـ`).
- Normalizes whitespace and strips letter-splitting separator obfuscation.
- Maps common numeral/leetspeak substitutions (`0/۰`, `1`, `3`, `4`, `5`, `7`, etc.).
- Collapses exaggerated repeated characters.

## 13.3. Word and Pattern Detection (`detectProfanity.ts`)
- Performs **token and word-boundary-aware matching** after obfuscation normalization so harmless words containing similar substrings are not falsely rejected (mitigating the Scunthorpe problem in both Persian and English).

## 13.4. Moderation Decision (v1)
- Version 1 returns a deterministic **`APPROVED`** or **`REJECTED`** result immediately so the signature interaction never stalls in a pending limbo state.
- Flagged rejections are logged in `moderation_records` (`result`, `reason_code`) for dictionary tuning without storing personal data.
- Rejection message:
  > *"Please keep your Christmas wish kind and respectful. Some words in your message are not allowed."*

## 13.5. Additional & Post-Publish Safety
- Length bounds (`2–30` name, `5–350` wish), rate limiting, Turnstile, HTML/script injection prevention, and plain-text rendering.
- **Community Reporting Auto-Hide:** If an opened wish receives **3 distinct visitor reports** via `POST /api/reports`, its status automatically updates to `hidden`.

---

# 14. Anonymous Visitor Identity

1. Cryptographically random UUIDv4 visitor ID generated on the server.
2. **Approved Security Hardening:** Cookie value is **signed with HMAC-SHA256** (`cw_vid=<uuid>.<signature>`) and verified via `crypto.subtle` on Cloudflare Workers so cookies cannot be forged or spoofed.
3. Cookie attributes: `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`.
4. `localStorage` is never used as authoritative visitor identity.

---

# 15. Gift System & Edge-Case Rules

## 15.1. Gift Creation & Locking
- Every approved wish creates 1 gift underneath the shared tree.
- All gifts remain locked until `2026-12-26 00:00 UTC`.

## 15.2. Gift Opening Rules (Dec 26 – Jan 1)
1. **Universal Eligibility:** Any visitor (whether or not they submitted a wish before Dec 25) can open **1 gift** during `GIFT_OPENING`.
2. Visitors cannot open their own gifts.
3. Each gift can only be opened **once globally** and then disappears from the shared tree.
4. Wish contents are returned only after a successful `POST /api/gifts/open` commit.
5. Reveal message: *"Someone left a little Christmas wish for you..."* + sender's first name + wish text.

## 15.3. Atomic Gift Opening & Concurrency (`409 Conflict`)
- Implemented with D1 conditional SQL / `db.batch()` backed by `UNIQUE(gift_id)` and `UNIQUE(visitor_id)` constraints on `gift_openings`.
- On simultaneous clicks on the same gift, the first request commits and the second receives **`409 Conflict`**; the UI smoothly removes the box and prompts the visitor to pick another gift.

## 15.4. Empty Gift Pool Fallback
- If all eligible gifts have already been unwrapped globally (or only the current visitor's own gift remains), the visitor receives a curated **Wonderland Blessing Card**:
  > *"Every visitor's gift beneath the tree has been unwrapped — here is a special wish from Christmas Wonderland."*

---

# 16. Christmas Countdown

| Local State | Countdown Appearance |
|---|---|
| Daytime | White cloud |
| Sunset | Golden and orange cloud |
| Twilight | Glowing crescent moon |
| Nighttime | Stars and glowing sky |

Value is always driven by the server-calibrated UTC timestamp and transitions into the celebration state at `2026-12-25 00:00 UTC`.

---

# 17. Christmas Celebration – December 25

Begins globally at **`2026-12-25 00:00 UTC`**:
1. Fireworks.
2. Stars forming **"Merry Christmas"**.
3. Snowman putting down/dropping its sign and dancing.
4. Enhanced Christmas tree lighting.
5. Celebration music track (if enabled).
6. Wish submission and gift opening remain disabled throughout December 25.

---

# 18. Website Operating Schedule

| Period (UTC) | Event State | Available Features |
|---|---|---|
| Before `2026-12-15 00:00` | `CLOSED` | Opening announcement |
| `2026-12-15 00:00` – `2026-12-25 00:00` | `PRE_CHRISTMAS` | Explore, submit one wish, view gifts |
| `2026-12-25 00:00` – `2026-12-26 00:00` | `CHRISTMAS_CELEBRATION` | Fireworks, star message, snowman dance |
| `2026-12-26 00:00` – `2027-01-02 00:00` | `GIFT_OPENING` | Open one gift and discover another wish |
| `2027-01-02 00:00` onward | `ENDED` | Interactions disabled |

All state transitions are calculated dynamically from UTC timestamps on the server; no Cron job is required to switch states.

---

# 19. Social Media Invitation

Two invitation banners only (English and Persian) sharing the same visual identity:
- Title, artwork, short invitation, opening date (**December 15, 2026**), QR code, and canonical website URL.

---

# 20. Approved Technology Stack & Deployment Architecture

## 20.1. Frontend
- **Next.js (Static Export `output: 'export'`)**, React, TypeScript, Tailwind CSS (with RTL-ready logical utilities and `src/locales/en.json`).
- Produces a fast static bundle with pre-rendered OpenGraph metadata and avoids SSR edge-adapter friction.

## 20.2. Interactive Rendering & UI Motion
- **PixiJS** for the 2.5D isometric scene, snow, dynamic sky gradients, `ColorMatrixFilter` transitions, additive lighting, aurora, Santa's sleigh, and fireworks.
- **Framer Motion** for EnterScreen, parchment wish form, animated signature, gift reveal modal, and UI transitions.

## 20.3. Backend & Unified Cloudflare Hosting
- **Cloudflare Workers + Hono** serving `/api/*` alongside **Cloudflare Workers Static Assets** in a single unified `wrangler deploy` project.
- **Cloudflare D1** for relational storage and atomic `db.batch()` operations.
- **Cloudflare Turnstile** + **Workers Rate Limiting** for bot and abuse protection.
- Optional **Cloudflare R2** / static assets for sprite sheets and compressed audio.

---

# 21. Project Structure

```text
christmas-wonderland/
│
├── public/
│   ├── assets/
│   │   ├── world/               # Neutral-lit 2.5D tree, ground, decorations
│   │   ├── characters/          # Snowman & Santa sleigh sprite sheets
│   │   ├── gifts/               # 6–8 gift box styles & ribbons
│   │   ├── particles/           # Snowflakes, sparkles, stars, fireworks
│   │   └── ui/                  # Parchment textures, icons
│   ├── audio/
│   │   ├── ambient/
│   │   └── celebration/
│   └── fonts/
│
├── src/                         # Next.js Frontend (Static Export)
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── world/               # ChristmasWorld, DayNightController, Tree, Snowman, GiftBoxes, Sky...
│   │   ├── ui/                  # EnterScreen, WishPaper, Signature, GiftReveal, MusicControls, Modal
│   │   └── effects/             # Fireworks, ChristmasCelebration
│   ├── hooks/                   # useLocalTime, useDayNight, useCountdown, useMusic, useVisitor
│   ├── locales/
│   │   └── en.json
│   ├── lib/
│   │   ├── moderation/          # Client pre-check helpers
│   │   ├── constants/           # UTC schedule & gift style metadata
│   │   └── apiClient.ts
│   └── types/                   # wish.ts, gift.ts, visitor.ts, world.ts, moderation.ts
│
├── worker/                      # Cloudflare Worker (Hono API + Static Assets)
│   ├── index.ts
│   ├── middleware/              # HMAC cookie auth, Origin check, rate limit, UTC event guard
│   ├── routes/                  # world, countdown, visitor, wishes, gifts, reports
│   ├── services/                # wishService, giftService, visitorService, moderationService
│   └── lib/
│       ├── moderation/
│       │   ├── normalizeText.ts
│       │   ├── detectProfanity.ts
│       │   ├── persian-profanity.json
│       │   ├── english-profanity.json
│       │   └── finglish-profanity.json
│       ├── security/            # HMAC-SHA256 cookie & Turnstile verification
│       └── db/                  # D1 query & batch helpers
│
├── database/
│   ├── schema.sql
│   └── migrations/
│
├── docs/
│   └── ARCHITECTURE.md
│
├── wrangler.jsonc
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

# 22. Database Design (Cloudflare D1)

## 22.1. `visitors`
- `id` (TEXT PRIMARY KEY)
- `created_at` (TEXT NOT NULL)
- `last_seen_at` (TEXT NOT NULL)

## 22.2. `wishes`
- `id` (TEXT PRIMARY KEY)
- `visitor_id` (TEXT UNIQUE NOT NULL REFERENCES `visitors(id)`)
- `display_name` (TEXT NOT NULL)
- `wish_text` (TEXT NOT NULL)
- `status` (TEXT NOT NULL — `approved` | `rejected` | `hidden`)
- `report_count` (INTEGER NOT NULL DEFAULT 0)
- `created_at` (TEXT NOT NULL)

## 22.3. `gifts`
- `id` (TEXT PRIMARY KEY)
- `wish_id` (TEXT UNIQUE NOT NULL REFERENCES `wishes(id)`)
- `gift_style` (TEXT NOT NULL)
- `created_at` (TEXT NOT NULL)

## 22.4. `gift_openings`
- `id` (TEXT PRIMARY KEY)
- `gift_id` (TEXT UNIQUE NOT NULL REFERENCES `gifts(id)`)
- `visitor_id` (TEXT UNIQUE NOT NULL REFERENCES `visitors(id)`)
- `opened_at` (TEXT NOT NULL)

## 22.5. `reports`
- `id` (TEXT PRIMARY KEY)
- `wish_id` (TEXT NOT NULL REFERENCES `wishes(id)`)
- `reporter_visitor_id` (TEXT NOT NULL REFERENCES `visitors(id)`)
- `report_reason` (TEXT NOT NULL)
- `created_at` (TEXT NOT NULL)
- `UNIQUE(wish_id, reporter_visitor_id)`

## 22.6. `moderation_records`
- `id` (TEXT PRIMARY KEY)
- `result` (TEXT NOT NULL — `APPROVED` | `REJECTED`)
- `reason_code` (TEXT)
- `created_at` (TEXT NOT NULL)

---

# 23. API Design

- `GET /api/world` — Returns server UTC time, global event state, approved wish count, unopened gift count, and public world info.
- `GET /api/countdown` — Returns current server UTC time, target timestamp, and remaining time.
- `GET /api/visitor` — Issues/verifies HMAC-signed cookie and returns `hasSubmittedWish`, `hasOpenedGift`, `ownGift`, and eligibility flags.
- `POST /api/wishes` — Validates Turnstile, Origin, rate limit, `PRE_CHRISTMAS` state, HMAC visitor cookie, and `WishModerationService`; atomically creates wish + gift via `db.batch()`.
- `GET /api/gifts` — Returns up to 32 sampled unopened gift metadata items (excluding opened, hidden, and current visitor's own gift; supports `?shuffle=1`); never exposes wish contents.
- `POST /api/gifts/open` — Validates Turnstile, `GIFT_OPENING` state, HMAC visitor cookie, and eligibility; atomically claims gift (`409 Conflict` on race condition) and returns sender name + wish.
- `POST /api/reports` — Validates Turnstile and visitor cookie; records unique report and auto-hides wish at 3 distinct reports.

---

# 24. Security Requirements

1. Server-side Zod input validation and length enforcement (`2–30` name, `5–350` wish).
2. HMAC-SHA256 signed `HttpOnly; Secure; SameSite=Lax` visitor cookies.
3. Cloudflare Turnstile verification on `POST /api/wishes`, `POST /api/gifts/open`, and `POST /api/reports`.
4. Cloudflare Workers Rate Limiting on write endpoints.
5. `Origin` / `Referer` validation on write requests.
6. Parameterized D1 SQL queries only.
7. Plain-text rendering of wishes (strict XSS prevention).
8. Atomic D1 operations and `UNIQUE` constraints preventing duplicate participation.
9. Server-side UTC event schedule enforcement.
10. Server-side trilingual moderation (`persian`, `english`, `finglish`).
11. No public exposure of `visitor_id` or unopened wish contents.

---

# 25. Shared World Synchronization

- Periodic API polling synchronizes total wish counts and the 32-slot gift showcase.
- WebSockets / Durable Objects are deferred unless real-time push becomes necessary.

---

# 26. Performance and Accessibility

- Responsive layout across desktop, tablet, and mobile.
- Compressed audio & optimized single-palette sprite sheets.
- Adaptive particle counts, hidden-tab pausing, and `prefers-reduced-motion` support.
- Keyboard-accessible controls, visible focus states, and accessible contrast.

---

# 27. End of Event

At `2027-01-02 00:00 UTC`, all interactive write operations disable automatically on the server and the scene displays:

> **"The magic may have faded, but the wishes remain."**

Anonymous visitor records and wishes follow a documented post-event retention/purge policy (e.g., archived or purged 30 days after closing).

---

# 28. Development Roadmap & Progress Tracker

> **Two-Stage Delivery Plan:**  
> **Stage 1 (Nov 30 – Dec 14 → Launch Dec 15):** Phases 1–6, 9 (Pre-Launch QA), and 10 (Launch Deploy).  
> **Stage 2 (Dec 15 – Dec 23 → Ready Before Dec 25):** Phases 7–8 (Dec 25 Celebration & Dec 26 Gift Opening) + Post-Launch QA.

## Phase 1 — Project Foundation (Stage 1)
- [x] Initialize Next.js (Static Export `output: 'export'`), TypeScript, and Tailwind CSS (logical RTL-ready utilities).
- [x] Configure `src/locales/en.json` i18n dictionary structure.
- [x] Configure Hono Worker (`worker/`) and unified `wrangler.jsonc` (Workers Static Assets + D1 binding).
- [x] Create `database/schema.sql` and initial D1 migration.
- [x] Establish project folder structure and environment variables (`.dev.vars` / secrets).
- [x] Run initial `"Hello World"` + D1 connectivity deploy test on Cloudflare.

## Phase 2 — Main Environment (Stage 1)
- [x] Create single-palette 2.5D isometric snowy landscape.
- [x] Build decorated Christmas tree centerpiece.
- [x] Add snowman character with `"Choose a gift box"` sign.
- [x] Add 6–8 gift box styles in a 32-slot showcase layout around the tree.
- [x] Implement `"Your Wish"` own-gift highlight + `"Shuffle / Explore more gifts"` UI.
- [x] Verify responsive composition across desktop, tablet, and mobile viewports.

## Phase 3 — Day and Night System (Stage 1)
- [x] Build `DayNightController` with `Intl.DateTimeFormat` timezone detection.
- [x] Implement optional browser geolocation + graceful local-clock fallback.
- [x] Calculate sunrise/sunset when coordinates are available.
- [x] Implement Daytime, Sunset, Twilight, and Nighttime palettes via PixiJS `ColorMatrixFilter`, dynamic sky gradient, and additive lights.
- [x] Implement smooth continuous transitions between all four states.
- [x] Adapt countdown sky presentation to the active local environmental state.

## Phase 4 — Environmental Animations & Audio (Stage 1)
- [x] Implement multi-layer snowfall particles with adaptive counts.
- [x] Animate flickering Christmas tree lights and glowing topper star.
- [x] Animate snowman blinking and idle state.
- [x] Add drifting clouds, sun/moon arcs, and twinkling stars.
- [x] Implement occasional aurora borealis, Santa's sleigh, and shooting stars.
- [x] Implement `EnterScreen` + `MusicControls` with synchronous iOS/Safari audio unlock.
- [x] Add hidden-tab pause and `prefers-reduced-motion` support.

## Phase 5 — Wish Form & Moderation (Stage 1)
- [ ] Build parchment-style `WishPaper` modal with Framer Motion.
- [ ] Add `display_name` (`2–30` chars) and `wish_text` (`5–350` chars) validation.
- [ ] Build `normalizeText.ts` (Persian/Arabic unification, ZWNJ/tatweel/separator stripping, leetspeak, repetition collapse).
- [ ] Build `detectProfanity.ts` with word-boundary matching against `persian-profanity.json`, `english-profanity.json`, and `finglish-profanity.json`.
- [ ] Build animated `"Leave Your Signature"` interaction and gift-to-tree placement animation.
- [ ] Integrate Cloudflare Turnstile widget into wish submission.

## Phase 6 — Backend, Security & Wish Persistence (Stage 1)
- [ ] Implement HMAC-SHA256 signed `HttpOnly` visitor cookie middleware + `/api/visitor`.
- [ ] Implement UTC event state calculator + `/api/world` + `/api/countdown`.
- [ ] Implement server-side Turnstile verification, Origin guard, and Workers Rate Limiting.
- [ ] Implement `POST /api/wishes` with server-side `WishModerationService`, `moderation_records` logging, and atomic D1 `db.batch()` wish + gift creation.
- [ ] Implement `GET /api/gifts` (32-slot sampling, `?shuffle=1`, strict exclusion of opened/hidden/own gifts).

## Phase 7 — Gift Opening System (Stage 2)
- [ ] Implement Dec 26 gift selection and unwrapping animation.
- [ ] Implement `POST /api/gifts/open` with atomic D1 claim + `409 Conflict` concurrent-click UX.
- [ ] Implement `GiftReveal` modal with sender first name and plain-text wish.
- [ ] Implement Wonderland Blessing fallback card when no eligible gifts remain.
- [ ] Implement `POST /api/reports` with 3-distinct-report automatic `hidden` enforcement.

## Phase 8 — Countdown & Christmas Celebration (Stage 2)
- [ ] Implement Dec 25 PixiJS fireworks effect.
- [ ] Implement `"Merry Christmas"` animated star formation.
- [ ] Animate snowman dropping its sign and dancing.
- [ ] Add enhanced Dec 25 tree lighting and celebration music track switch.

## Phase 9 — Security & Quality Assurance (Stage 1 & Stage 2)
- [ ] Verify duplicate wish prevention & HMAC cookie tamper rejection.
- [ ] Test Persian, English, and Finglish profanity + obfuscation bypasses + false-positive safety.
- [ ] Test duplicate, self-gift, and simultaneous (`409`) gift-opening requests.
- [ ] Verify UTC event schedule cannot be bypassed by device clock changes.
- [ ] Verify Turnstile and rate-limiting enforcement.
- [ ] Test mobile FPS, iOS Safari audio unlock, and cross-browser compatibility.

## Phase 10 — Deployment & Launch (Stage 1)
- [ ] Configure production Wrangler secrets (HMAC secret, Turnstile secret) and D1 database.
- [ ] Apply production D1 migrations (`schema.sql`).
- [ ] Configure custom domain & verify HTTPS + OpenGraph previews.
- [ ] Verify production APIs, UTC timestamps, and local day/night behavior.
- [ ] Prepare Persian and English social media invitation banners with verified QR codes.
- [ ] Publish live site ahead of `2026-12-15 00:00 UTC`.

---

# 29. Testing Checklist

## Visual Environment
- [ ] Main environment renders correctly.
- [ ] Christmas tree looks correct.
- [ ] Snowman animations work.
- [ ] Snowfall works.
- [ ] Christmas lights animate.
- [ ] Clouds move.
- [ ] Sun appears during daytime.
- [ ] Moon appears at night.
- [ ] Aurora appears occasionally.
- [ ] Santa's sleigh appears occasionally.
- [ ] Shooting stars work.
- [ ] Mobile layout works.
- [ ] 32-slot gift showcase and Shuffle work cleanly.

## Day and Night
- [ ] Browser timezone is detected.
- [ ] Local time is used for environmental state.
- [ ] Sunrise and sunset calculations work when coordinates are available.
- [ ] Geolocation is optional.
- [ ] Fallback behavior works without geolocation.
- [ ] Daytime, Sunset, Twilight, and Nighttime render correctly.
- [ ] Transitions via `ColorMatrixFilter` / sky interpolation are smooth.
- [ ] Countdown appearance adapts to local environment.

## Global Event Clock
- [ ] Countdown uses server-calibrated UTC.
- [ ] All visitors see the same countdown value.
- [ ] Christmas celebration starts at `2026-12-25 00:00 UTC`.
- [ ] Gift opening starts at `2026-12-26 00:00 UTC`.
- [ ] Gift opening ends at `2027-01-02 00:00 UTC`.
- [ ] Changing device time does not bypass restrictions.

## Wish Submission
- [ ] First name (`2–30` chars) is required.
- [ ] Wish text (`5–350` chars) is required.
- [ ] Persian, English, and Finglish profanity is detected.
- [ ] Common obfuscation patterns are detected.
- [ ] Harmless words are not unnecessarily rejected.
- [ ] Signature is blocked for rejected wishes and zero DB records are created.
- [ ] Approved wishes create exactly one wish + one gift atomically.
- [ ] Visitor's own gift appears with `"Your Wish"` highlight.
- [ ] Duplicate submissions are rejected.
- [ ] Submission is disabled outside `PRE_CHRISTMAS`.

## Gift Opening
- [ ] Gifts remain locked before December 26.
- [ ] Any visitor can open one gift (even without a prior wish).
- [ ] Visitors cannot open their own gifts.
- [ ] A gift can only be opened once globally and disappears afterward.
- [ ] Simultaneous opening requests safely return `409 Conflict` to the second visitor.
- [ ] Empty gift pool triggers the Wonderland Blessing fallback card.
- [ ] 3 distinct visitor reports auto-hide a wish.

## Christmas Celebration
- [ ] Fireworks work.
- [ ] Stars spell `"Merry Christmas"`.
- [ ] Snowman drops sign and performs dancing animation.
- [ ] Celebration begins globally at `2026-12-25 00:00 UTC`.
- [ ] Gift opening remains disabled on December 25.

## Security & Audio
- [ ] HMAC-signed `HttpOnly` visitor cookies reject tampering.
- [ ] Server-side validation, Origin check, Turnstile, and rate limiting work.
- [ ] Wish contents are never exposed prematurely.
- [ ] Moderation cannot be bypassed through direct API requests.
- [ ] iOS Safari audio unlocks synchronously on `"Enter the Wonderland"`.

## Deployment
- [ ] Production website loads correctly over HTTPS.
- [ ] Production APIs and D1 migrations work.
- [ ] Static assets and OpenGraph meta tags load correctly.
- [ ] Mobile performance is acceptable.
- [ ] QR codes lead to the canonical website URL.

---

# 30. Scope and Priorities

Priority order:
1. Main 2.5D environment.
2. Responsive layout.
3. Day and night system.
4. Core environmental animations.
5. Wish submission.
6. Trilingual profanity moderation (`persian`, `english`, `finglish`).
7. HMAC-signed anonymous visitor identity.
8. Shared 32-slot gift collection.
9. One-wish and one-gift rules.
10. UTC countdown and event schedule.
11. Gift opening (`409` concurrency + fallback card).
12. Christmas celebration.
13. Music and decorative refinements.

Never compromise wish submission integrity, profanity detection, gift-opening atomicity, database consistency, global UTC timing, or security.

---

# 31. Final Vision

Christmas Wonderland should feel like a small Christmas story that visitors can participate in. Visitors around the world experience different local skies, yet share one Christmas tree, one global celebration on December 25, and one gift-opening moment starting December 26.

**Christmas Wonderland is a place where people who may never meet can still share a little Christmas magic.**

---

# 32. Immediate Action Plan

- [x] Confirm GitHub repository `christmas-wonderland` (remote `origin` configured).
- [x] Finalize architectural decisions and save `docs/ARCHITECTURE.md` + `README.md`.
- [ ] Prepare visual references and single-palette isometric sprite requirements.
- [ ] Set up Cloudflare project, D1 database, and Turnstile keys.
- [x] Execute Phase 1 foundation scaffold and deploy verification.

**Development principle: Build the world first, make it interactive second, connect the shared backend third, and add the final Christmas magic last.**
