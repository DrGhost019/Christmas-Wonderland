# 🎄 Christmas Wonderland

> **One tree, many wishes, one shared Christmas experience.** ✨

---

## 📋 Project Metadata

| Property | Value |
|---|---|
| **Project Name** | 🎄 Christmas Wonderland |
| **Project Type** | 🌍 Interactive, Shared Christmas Web Experience |
| **Target Event** | 🎅 Christmas 2026 |
| **Website Opening** | 🗓️ December 15, 2026 (`00:00 UTC`) |
| **Christmas Celebration** | 🎆 December 25, 2026 (`00:00 UTC`) |
| **Gift Opening Period** | 🎁 December 26, 2026 – January 1, 2027 |
| **Event Closing** | ❄️ January 2, 2027 (`00:00 UTC`) |
| **Hosting Platform** | ☁️ Cloudflare (Workers + Static Assets + D1 + Turnstile) |
| **Primary Language** | 🌐 English (with i18n & RTL-ready architecture for Persian) |
| **Visual Style** | 🎨 2.5D Isometric |
| **Main Concept** | 🎄 One tree, many wishes, one shared Christmas experience |

---

## 1. 🌟 Project Overview

**Christmas Wonderland** is an interactive Christmas-themed website that allows people from different countries to participate in one shared magical Christmas experience.

The website presents a cozy snowy world containing:

- 🎄 A large decorated Christmas tree
- ⛄ A friendly animated snowman
- 🎁 Colorful wrapped gift boxes
- ❄️ Continuous multi-layer snowfall
- 🌤️ A dynamic sky (Daytime, Sunset, Twilight, and Nighttime)
- ✨ Christmas lights and glowing decorations
- 🌌 Occasional aurora borealis
- 🛷 Santa Claus, his sleigh, and reindeer
- ⏳ A synchronized global Christmas countdown
- 🎵 Background Christmas music

Visitors can explore the world, choose a gift box, and leave a Christmas wish. Every successfully submitted wish becomes a gift placed underneath the **same shared Christmas tree**.

On **December 25**, the world celebrates Christmas simultaneously with fireworks, animated stars spelling **"Merry Christmas"**, and a dancing snowman.

Starting **December 26**, visitors can return to the website, open one gift belonging to another visitor, and discover the wish hidden inside it.

**One tree. Many wishes. A little Christmas magic.** 🎄✨

---

## 2. 🎯 Main Project Objectives

1. 🎨 Create a visually attractive and immersive Christmas environment.
2. 🕹️ Provide an interactive world rather than a conventional flat website.
3. 💌 Allow visitors to share one anonymous Christmas wish.
4. 🎁 Build a shared collection of gift boxes underneath one Christmas tree.
5. 🔍 Allow visitors to discover another person's wish after Christmas.
6. 🌍 Synchronize important Christmas events globally using UTC.
7. 🌅 Adapt the visual environment dynamically to each visitor's local time.
8. 🔁 Encourage visitors to return after Christmas to unwrap a wish.
9. 🛡️ Provide a safe space by preventing profanity, abuse, and inappropriate wishes.
10. 📱 Deliver a responsive, smooth experience across desktop, tablet, and mobile devices.

---

## 3. 🌍 Target Audience & Localization

Christmas Wonderland is designed for an international audience and supports:

- 🖥️ Desktop computers & laptops
- 📱 Tablets & mobile phones

### Language & Internationalization (i18n)
- The initial interface language is **English**.
- All UI copy is isolated into structured translation dictionaries (e.g., `src/locales/en.json`) from day one.
- Layouts use RTL-ready Tailwind CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`) so **Persian (`fa.json`)** and other languages can be added smoothly in future releases without refactoring styles.
- Participation is completely **anonymous** — no account registration or personal email/phone is required.

---

## 4. 🎨 Visual Design and Art Direction

### 4.1. Visual Style
The website uses a **2.5D Isometric** visual style, rendered with optimized 2D artwork, sprite sheets, particle effects, and lighting layers to look like a miniature 3D winter diorama.

The atmosphere should feel:
- ✨ Magical & cozy
- 🕊️ Peaceful & festive
- 🕹️ Interactive & visually consistent

### 4.2. Smart Single-Palette Asset Strategy
To keep asset sizes lightweight, maintain consistent art direction, and guarantee buttery-smooth environmental transitions:
- Core world artwork (Christmas tree, snowman, snowy ground, gift boxes in 6–8 ribbon/color styles) is designed in a **single clean neutral-lit palette** rather than duplicating four separate heavy background sets.
- `DayNightController` drives real-time **PixiJS `ColorMatrixFilter` / layer tinting**, a **dynamic gradient sky**, and **additive glow sprites** (lights, moon, stars, aurora) for Daytime, Sunset, Twilight, and Nighttime.

### 4.3. Main Environment
- 🏔️ Snow-covered isometric landscape
- 🎄 Large decorated Christmas tree (the visual center of the world)
- ⛄ Friendly snowman positioned near the tree
- 🎁 Curated gift box display around the tree base
- ☁️ Dynamic sky with sun, moon, clouds, stars, and ambient effects

---

## 5. 🌅 Dynamic Day and Night System

Each visitor experiences the world according to their **own local time**, completely independent of the global Christmas countdown:
- ☀️ A visitor in **Tehran** may see bright daytime.
- 🌇 A visitor in **London** may see golden sunset.
- 🌙 A visitor in **Tokyo** may see a starry night.

All three visitors are viewing the **exact same shared Christmas tree and gifts** under different local skies.

### 5.1. Four Environmental States

| State | Visual Characteristics | Animations | Countdown Appearance & Copy |
|---|---|---|---|
| **1. Daytime** ☀️ | Blue sky, bright sunlight, white clouds, natural snow illumination, soft shadows | Moving sun, drifting clouds, occasional birds, snowman blinking/idle, subtle tree lights | Inside a soft white cloud: *"Christmas is getting closer!"* |
| **2. Sunset** 🌇 | Orange/pink/purple sky, warm sunlight, longer shadows, golden snow highlights | Sun approaching horizon, warm color shifts, glowing tree lights, warm snowman lighting | Inside a golden-orange glowing cloud: *"The magic is almost here..."* |
| **3. Twilight / Dusk** 🌆 | Deep blue/purple sky, first stars, rising moon, cool ambient light | Moon appearing, stars emerging, brighter tree lights, occasional aurora | Inside a glowing crescent moon / glass element: *"A little more Christmas magic..."* |
| **4. Nighttime** 🌙 | Deep navy sky, moon, twinkling stars, glowing tree lights, cool moonlight | Twinkling stars, shooting stars, occasional aurora borealis, Santa's sleigh | Between glowing stars: *"The stars are counting down to Christmas!"* |

### 5.2. Local Time & Optional Geolocation
- Browser timezone is detected using `Intl.DateTimeFormat().resolvedOptions().timeZone`.
- Optional browser Geolocation may be requested solely for precise local sunrise/sunset calculation.
- **Geolocation is strictly optional**: if denied or unavailable, the system falls back gracefully to the visitor's local clock and configurable local-time state ranges without blocking access.

### 5.3. Smooth Transitions & `DayNightController`
A centralized `DayNightController` manages:
1. Local time & timezone detection
2. Optional coordinates & sunrise/sunset math
3. Continuous state interpolation (sky gradients, `ColorMatrixFilter` tints, sun/moon arcs, cloud opacity, star fade-in, tree light glow intensity)
4. Broadcasting environmental state to all world and UI components

---

## 6. ⏰ Global Christmas Event Clock

While local skies vary by timezone, all Christmas milestones occur at the **exact same global instant in UTC**:

| Event | UTC Timestamp | Event State |
|---|---|---|
| 🔒 Before Launch | Before `2026-12-15 00:00 UTC` | `CLOSED` |
| 🎄 Website Opens & Wish Submission Begins | `2026-12-15 00:00 UTC` | `PRE_CHRISTMAS` |
| 🎆 Wish Submission Closes & Celebration Begins | `2026-12-25 00:00 UTC` | `CHRISTMAS_CELEBRATION` |
| 🎁 Gift Opening Begins | `2026-12-26 00:00 UTC` | `GIFT_OPENING` |
| ❄️ Gift Opening Ends & Event Closes | `2027-01-02 00:00 UTC` | `ENDED` |

### 6.1. Authoritative Server Time & Countdown
- All event state transitions are computed on **Cloudflare Workers** using server UTC time—never trusted to the visitor's device clock.
- `GET /api/world` and `GET /api/countdown` provide the authoritative server UTC timestamp so the frontend calibrates its countdown offset accurately.
- Every visitor worldwide sees the identical Days, Hours, Minutes, and Seconds countdown value.

---

## 7. 🎄 Main Christmas Tree & Shared Gift Pool

The Christmas tree is the centerpiece of the world:
- Decorated with ornaments, a glowing topper star, subtle sway, and lights whose additive glow intensifies from sunset through night.
- Displays a **live total counter** of approved wishes / unopened gifts resting beneath the tree (e.g., *"148 wishes beneath the tree"*).

### Scalable Shared Gift Display (32-Slot Showcase)
To preserve visual composition and smooth mobile FPS even if thousands of visitors participate:
- Up to **32 curated isometric gift slots** are rendered neatly around the base of the tree, sampled from real unopened gifts in Cloudflare D1.
- When total unopened gifts exceed 32, a subtle **"Explore more gifts" / Shuffle** control lets visitors cycle through other unopened gifts under the tree.
- **Own Gift Visibility:** Once a visitor submits their wish, their own gift box remains visible to them beneath the tree with a subtle golden `"Your Wish"` glow/badge (so they can see it resting safely), while remaining locked against self-opening.
- When any visitor opens a gift, it disappears globally from the shared pool.

---

## 8. ⛄ Snowman Character

- Friendly 2.5D animated character standing near the tree.
- Blinks periodically and performs subtle idle animations adapted to the local time of day.
- Holds a wooden sign displaying: **"Choose a gift box"** 🪧
- During `CHRISTMAS_CELEBRATION` (Dec 25), the snowman sets down its sign and performs a joyful **dancing animation** 💃⛄.

---

## 9. ✨ Environmental Animations & Performance

- ❄️ **Snowfall:** Multi-depth particle layers with varied flake sizes, speeds, and gentle horizontal drift.
- 💡 **Tree Lights:** Natural flickering glow that scales up in Sunset/Twilight/Nighttime.
- 🌌 **Aurora Borealis:** Occasional green/blue/purple flowing ribbons in the night sky (never permanent or obscuring UI).
- 🛷 **Santa's Sleigh & Reindeer:** Occasional randomized silhouette flying across the twilight/night sky.
- 🌠 **Shooting Stars:** Subtle, brief streaks across the nighttime sky.

### Performance & Accessibility Safeguards
- Pause animation loops when `document.hidden` is true.
- Adaptive particle counts for lower-powered mobile devices + optional simplified visual mode.
- Full support for `prefers-reduced-motion`, keyboard navigation, accessible focus rings, and readable contrast.

---

## 10. 🎵 Background Music

- Controls: **Play / Pause**, **Mute / Unmute**, **Volume slider**, and **Track switcher**.
- Uses only original, public-domain, or properly licensed compressed audio tracks (`ambient/` and `celebration/`).
- **Mobile & iOS Safari Compatibility:** Because browsers restrict autoplay with sound, audio playback (`audio.play()`) is unlocked **synchronously inside the click event handler** of the `"Enter the Wonderland"` button (before any `await` or network calls).
- If a visitor manually pauses or mutes music, the app respects their preference and never restarts audio automatically.

---

## 11. 🧭 Visitor Journey

### Step 1: Enter the Wonderland 🚪
- Welcoming landing screen:
  - Headline: **"Welcome to Christmas Wonderland"**
  - Subtitle: *"A little world of snow, wishes, and Christmas magic."*
  - CTA Button: **"Enter the Wonderland"**
- Clicking enters the world and unlocks audio synchronously.

### Step 2: Explore the Environment 👀
- Visitors observe the tree, snowman, falling snow, dynamic sky, countdown, and shared gift boxes.

### Step 3: Choose a Gift Box 🎁
- During `PRE_CHRISTMAS`, clicking an available gift box blurs the background slightly and opens a **parchment-style wish form**.

### Step 4: Write a Wish ✍️
- Two required fields (no personal data requested):
  1. **Your First Name** (`2–30` characters) — *"You don't need to use your full name. Just your first name is enough."*
  2. **Your Christmas Wish** (`5–350` characters)

### Step 5: Wish Moderation 🛡️
- Both frontend pre-checks and authoritative backend moderation verify length, formatting, and bilingual profanity rules before allowing submission.

### Step 6: Leave Your Signature 🖋️
- Instead of a conventional Submit button, the parchment displays **"Leave Your Signature"**.
- Clicking triggers:
  1. Preliminary frontend validation
  2. Authoritative Cloudflare Worker validation + Turnstile verification + D1 atomic insert
  3. On approval: animated ink signature appears, the chosen gift box animates beneath the tree with a `"Your Wish"` glow, and confirmation displays: *"Your wish is now resting beneath the Christmas tree."*
  4. On rejection: signature animation is blocked, no wish/gift is created, and a polite error message is shown.

### Step 7: Return After Christmas (Dec 26 – Jan 1) 🎉
- Visitors return during `GIFT_OPENING`, select one unopened gift belonging to someone else, watch the unwrapping animation, and read the hidden wish.

---

## 12. 📜 Wish Submission Rules (Backend-Enforced)

1. Each visitor identity may submit **at most 1 wish** and select **1 gift style**.
2. First name (`2–30` chars) and wish text (`5–350` chars) are required.
3. Wish text and display name must pass `WishModerationService`.
4. Submissions are only accepted during `PRE_CHRISTMAS` (`2026-12-15 00:00 UTC` – `2026-12-25 00:00 UTC`).
5. Wish and gift creation occur in a single atomic D1 operation (`db.batch()`).
6. Duplicate or invalid requests are rejected server-side.

---

## 13. 🛡️ Profanity Detection & Wish Moderation (`WishModerationService`)

Content safety is mandatory and strictly enforced on **both frontend and backend** (Cloudflare Workers before any D1 write).

### 13.1. Trilingual Dictionaries
Independently maintained JSON dictionaries so words can be updated without changing logic:
- `persian-profanity.json` (Persian)
- `english-profanity.json` (English)
- `finglish-profanity.json` (Persian written in Latin script / Finglish)

### 13.2. Text Normalization (`normalizeText.ts`)
Normalization runs on a copy for moderation while preserving the visitor's original approved text for display:
- Unify Arabic/Persian character variants (`ي -> ی`, `ك -> ک`, `ة -> ه`, etc.)
- Strip zero-width non-joiners (`\u200c`), zero-width spaces, and tatweel (`ـ`)
- Collapse unusual whitespace and separator obfuscation (spaces/dots/dashes between letters)
- Map common leetspeak and numeral substitutions (`0/۰`, `1`, `3`, `4`, `5`, `7`, etc.)
- Collapse exaggerated repeated characters (e.g. `heeeeey` -> `heey` / `hey`)

### 13.3. Word-Boundary & Pattern Detection (`detectProfanity.ts`)
- Performs **token and word-boundary-aware matching** after obfuscation normalization to prevent false positives on harmless substrings (avoiding the Scunthorpe problem in both Persian and English, e.g., *classic* or *مسکونی*).

### 13.4. Moderation Decision (v1)
- For v1, `WishModerationService` returns an immediate deterministic **`APPROVED`** or **`REJECTED`** decision so the signature interaction never stalls in an unresolved state.
- Rejected attempts are never stored as public wishes; flagged attempts are logged in `moderation_records` (`result`, `reason_code`) without sensitive user data for filter tuning.
- On rejection, the visitor sees:
  > *"Please keep your Christmas wish kind and respectful. Some words in your message are not allowed."*

### 13.5. Post-Publication Safety & Auto-Hide
- HTML/script injection is blocked and wishes are always rendered as **plain text**.
- Rate limiting and Cloudflare Turnstile protect submission endpoints.
- **Community Reporting (`POST /api/reports`):** If an opened wish receives **3 distinct visitor reports**, its status automatically transitions to `hidden` so inappropriate content is immediately removed from circulation.

---

## 14. 🕵️ Anonymous Visitor Identity & Security

- No traditional login or registration is required.
- When a visitor first interacts with the API, the Worker issues a cryptographically random UUIDv4 visitor ID **signed with HMAC-SHA256** (`cw_vid=<uuid>.<signature>`) inside a cookie:
  - `HttpOnly`
  - `Secure`
  - `SameSite=Lax`
  - `Path=/`
- Every API request verifies the HMAC signature using Web Crypto (`crypto.subtle`) on the Worker so cookies cannot be forged or spoofed.
- `localStorage` is **never** used as the authoritative visitor identity.

---

## 15. 🎁 Gift System & Opening Edge Cases

### 15.1. Gift Lifecycle
- Every approved wish creates 1 gift underneath the shared tree.
- All gifts remain **locked** until `2026-12-26 00:00 UTC`.

### 15.2. Gift Opening Rules (Dec 26 – Jan 1)
1. **Universal Eligibility:** Any visitor (whether or not they submitted a wish before Dec 25) can open **1 gift** during `GIFT_OPENING`.
2. Visitors **cannot** open their own gift.
3. Each gift can only be opened **once globally**; once opened, it disappears from the shared tree.
4. Wish contents are never exposed in public list endpoints (`GET /api/gifts`)—only returned upon a successful `POST /api/gifts/open`.

### 15.3. Atomic Gift Opening & Concurrency (`409 Conflict`)
- Gift opening uses Cloudflare D1 atomic conditional updates / `db.batch()` backed by `UNIQUE` constraints on both `gift_openings.gift_id` and `gift_openings.visitor_id`.
- If two visitors click the exact same gift simultaneously:
  - The first request succeeds and reveals the wish (*"Someone left a little Christmas wish for you..."* + sender's first name + wish text).
  - The second request receives **`409 Conflict`**; the frontend smoothly removes that box with a sparkle effect and informs the visitor: *"Someone just unwrapped this gift a moment ago! Please choose another one."*

### 15.4. Empty Gift Pool Fallback
- Because wish submission closes on Dec 25 and each gift is single-use, high post-Christmas traffic may eventually unwrap all eligible gifts (or leave only the current visitor's own gift).
- In that case, instead of an empty dead-end, the visitor is presented with a special curated **Wonderland Blessing Card**:
  > *"Every visitor's gift beneath the tree has been unwrapped — here is a special wish from Christmas Wonderland."*

---

## 16. ⏳ Christmas Countdown

- Integrated visually into the sky according to the visitor's local environmental state (`Daytime` cloud, `Sunset` golden cloud, `Twilight` crescent moon, `Nighttime` glowing stars).
- Driven by server-calibrated UTC timestamps.
- Automatically transitions into the **Christmas Celebration** state at `2026-12-25 00:00 UTC`.

---

## 17. 🎆 Christmas Celebration – December 25

Begins globally at **`2026-12-25 00:00 UTC`**:
1. 🎇 Animated PixiJS fireworks
2. ⭐ Stars forming **"Merry Christmas"** across the sky
3. ⛄ Snowman drops its sign and dances happily
4. 🎄 Enhanced Christmas tree lighting
5. 🎶 Celebration music track (if audio is enabled)
6. 🔒 Both wish submission and gift opening remain disabled throughout Dec 25

---

## 18. 📅 Website Operating Schedule

| Period (UTC) | Event State | Available Features |
|---|---|---|
| Before `2026-12-15 00:00` | `CLOSED` | Opening announcement & countdown |
| `2026-12-15 00:00` – `2026-12-25 00:00` | `PRE_CHRISTMAS` | Explore world, submit 1 wish, view shared gifts |
| `2026-12-25 00:00` – `2026-12-26 00:00` | `CHRISTMAS_CELEBRATION` | Fireworks, star message, dancing snowman |
| `2026-12-26 00:00` – `2027-01-02 00:00` | `GIFT_OPENING` | Open 1 gift belonging to another visitor |
| From `2027-01-02 00:00` onward | `ENDED` | Interactions disabled; peaceful closing scene |

---

## 19. 📣 Social Media Invitation

Two unified invitation banners (English and Persian) sharing identical visual identity:
- Title: **Christmas Wonderland — A Wish Under One Christmas Tree**
- Short invitation copy + opening date (**December 15, 2026**)
- Direct QR code & canonical URL

> **English Banner Copy:**
> *What if your Christmas wish could become part of something magical?*
> Welcome to **Christmas Wonderland** — a little snowy world where everyone can leave a wish beneath one Christmas tree.
> Explore the winter world, choose a gift box, and leave your Christmas wish. Come back starting December 26 to open one gift and discover someone else's wish.
> **One tree. Many wishes. A little Christmas magic.**
> Gates open December 15, 2026.

---

## 20. 🛠️ Technology Stack

| Layer | Choice | Rationale |
|---|---|---|
| **Frontend Framework** | **Next.js (Static Export `output: 'export'`) + React + TypeScript** | Clean, fast build with pre-rendered OpenGraph metadata and zero SSR adapter overhead |
| **Styling & i18n** | **Tailwind CSS** (logical properties) + `locales/en.json` | Responsive, mobile-first, ready for Persian RTL expansion |
| **2.5D Interactive World** | **PixiJS** | High-performance layered 2D sprites, `ColorMatrixFilter` day/night transitions, snow/aurora/fireworks particles |
| **UI Animations** | **Framer Motion** | Landing screen, parchment modal, ink signature animation, gift reveal |
| **Backend API & Hosting** | **Cloudflare Workers + Hono + Workers Static Assets** | Single unified `wrangler deploy` serving both static assets and low-latency `/api/*` endpoints |
| **Database** | **Cloudflare D1** | Relational SQLite at the edge with atomic `db.batch()` & strict `UNIQUE` constraints |
| **Bot & Abuse Protection** | **Cloudflare Turnstile + Workers Rate Limiting** | Protects wish submission, gift opening, and reporting |
| **Static Media (Optional)** | **Cloudflare Assets / R2** | Optimized sprite sheets, textures, and compressed audio |

---

## 21. 📁 Project Structure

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
│   │   ├── ambient/             # Compressed ambient Christmas tracks
│   │   └── celebration/         # Dec 25 celebration track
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
│   │   └── en.json              # i18n strings (ready for fa.json)
│   ├── lib/
│   │   ├── moderation/          # Shared normalization & client pre-check helpers
│   │   ├── constants/           # UTC event timestamps & gift style configs
│   │   └── apiClient.ts
│   └── types/                   # wish.ts, gift.ts, visitor.ts, world.ts, moderation.ts
│
├── worker/                      # Cloudflare Worker (Hono API + Static Assets)
│   ├── index.ts                 # Hono app entry & route mounting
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
│       ├── security/            # HMAC-SHA256 cookie signing & Turnstile verification
│       └── db/                  # D1 query & batch helpers
│
├── database/
│   ├── schema.sql
│   └── migrations/
│
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── ARCHITECTURE.md
│   └── MODERATION.md
│
├── wrangler.jsonc
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

## 22. 🗄️ Database Design (Cloudflare D1)

### `visitors`
- `id` (TEXT PRIMARY KEY — UUIDv4)
- `created_at` (TEXT — ISO UTC)
- `last_seen_at` (TEXT — ISO UTC)

### `wishes`
- `id` (TEXT PRIMARY KEY)
- `visitor_id` (TEXT UNIQUE NOT NULL REFERENCES `visitors(id)`)
- `display_name` (TEXT NOT NULL — 2–30 chars)
- `wish_text` (TEXT NOT NULL — 5–350 chars)
- `status` (TEXT NOT NULL — `approved` | `rejected` | `hidden`)
- `report_count` (INTEGER NOT NULL DEFAULT 0)
- `created_at` (TEXT — ISO UTC)

### `gifts`
- `id` (TEXT PRIMARY KEY)
- `wish_id` (TEXT UNIQUE NOT NULL REFERENCES `wishes(id)`)
- `gift_style` (TEXT NOT NULL)
- `created_at` (TEXT — ISO UTC)

### `gift_openings`
- `id` (TEXT PRIMARY KEY)
- `gift_id` (TEXT UNIQUE NOT NULL REFERENCES `gifts(id)`)
- `visitor_id` (TEXT UNIQUE NOT NULL REFERENCES `visitors(id)`)
- `opened_at` (TEXT — ISO UTC)

### `reports`
- `id` (TEXT PRIMARY KEY)
- `wish_id` (TEXT NOT NULL REFERENCES `wishes(id)`)
- `reporter_visitor_id` (TEXT NOT NULL REFERENCES `visitors(id)`)
- `report_reason` (TEXT NOT NULL)
- `created_at` (TEXT — ISO UTC)
- `UNIQUE(wish_id, reporter_visitor_id)` — prevents one visitor from multi-reporting the same wish

### `moderation_records`
- `id` (TEXT PRIMARY KEY)
- `result` (TEXT NOT NULL — `APPROVED` | `REJECTED`)
- `reason_code` (TEXT)
- `created_at` (TEXT — ISO UTC)

---

## 23. 🔌 API Design

| Endpoint | Method | Responsibility |
|---|---|---|
| `/api/world` | `GET` | Current UTC server time, global event state, total approved wishes, total unopened gifts |
| `/api/countdown` | `GET` | Current server UTC time, target timestamp, remaining milliseconds |
| `/api/visitor` | `GET` | Issues/verifies HMAC-signed `cw_vid` cookie; returns `hasSubmittedWish`, `hasOpenedGift`, `ownGift`, and eligibility flags |
| `/api/wishes` | `POST` | Validates Turnstile, Origin, rate limit, `PRE_CHRISTMAS` state, HMAC visitor cookie, moderation rules; atomically inserts wish + gift via `db.batch()` |
| `/api/gifts` | `GET` | Returns up to 32 sampled unopened gift metadata items (excluding opened, hidden, and current visitor's own gift; supports `?shuffle=1`); **never** exposes wish text |
| `/api/gifts/open` | `POST` | Validates Turnstile, `GIFT_OPENING` state, HMAC visitor cookie, eligibility; atomically claims gift (`409` on race condition) and reveals sender name + wish |
| `/api/reports` | `POST` | Validates Turnstile & visitor cookie; records unique report and auto-hides wish at 3 distinct reports |

---

## 24. 🔐 Security Requirements

1. ✅ Strict server-side validation on every endpoint (Zod schemas + length/type guards).
2. ✅ HMAC-SHA256 signed `HttpOnly; Secure; SameSite=Lax` visitor cookies.
3. ✅ Cloudflare Turnstile verification on all public write actions (`wishes`, `gifts/open`, `reports`).
4. ✅ Cloudflare Workers Rate Limiting on write endpoints.
5. ✅ Origin / Referer verification on `POST` routes.
6. ✅ Parameterized D1 SQL queries only (zero string concatenation).
7. ✅ Plain-text wish rendering (strict XSS/HTML/script prevention).
8. ✅ Atomic D1 constraints (`UNIQUE` indexes + `db.batch()`) preventing duplicate wishes or double gift openings.
9. ✅ Server-side UTC clock as the sole source of truth for event schedule.
10. ✅ No public exposure of `visitor_id` or unopened wish contents.

---

## 25. 🔄 Shared World Synchronization & End of Event

- **Synchronization:** Periodic lightweight API polling keeps the live wish counter and gift showcase updated across visitors without requiring WebSockets or Durable Objects in v1.
- **End of Event (`2027-01-02 00:00 UTC`):** All write interactions disable automatically on the server. The world transitions into a serene winter scene with the closing message:
  > **"The magic may have faded, but the wishes remain."** ❄️✨
- **Data Retention:** Anonymous visitor records and wishes are archived or purged on a documented post-event schedule (e.g., 30 days after closing).

---

## 26. 🚀 Two-Stage Development Roadmap

Because launch day is **December 15, 2026**, development is structured into two focused release milestones so core launch quality is never compromised:

### 🏁 Release Stage 1: Launch Ready (Nov 30 – Dec 14 → Live Dec 15)
1. **Foundation & Deployment Pipeline:** Repo setup, Next.js Static Export + Hono Worker + Wrangler D1 binding + `"Hello World"` production deploy test.
2. **Main 2.5D Isometric World:** Snowy landscape, Christmas tree, snowman holding sign, 32-slot gift showcase, responsive desktop/mobile layout.
3. **Day & Night System:** `DayNightController`, browser timezone + optional geolocation, smooth `ColorMatrixFilter`/sky transitions across all 4 states, adaptive countdown UI.
4. **Core Ambient Animations & Audio:** Multi-layer snowfall, twinkling lights, clouds, sun/moon/stars, occasional aurora & Santa's sleigh, iOS-safe synchronous music controls.
5. **Wish Flow & Moderation:** Parchment form, animated signature, `WishModerationService` (Persian + English + Finglish), Turnstile, HMAC cookies, atomic D1 wish + gift creation.
6. **Pre-Launch QA & Marketing:** Security & bypass testing, mobile FPS check, HTTPS/domain verification, English & Persian social banners with QR codes.

### 🎆 Release Stage 2: Celebration & Gift Opening (Dec 15 – Dec 23 → Ready Before Dec 25)
7. **Christmas Celebration (Dec 25):** PixiJS fireworks, stars spelling `"Merry Christmas"`, snowman dropping sign & dancing, enhanced tree lights, celebration music track.
8. **Gift Opening (Dec 26 – Jan 1):** Gift selection & unwrapping animation, atomic D1 `POST /api/gifts/open` + `409 Conflict` race-condition UX, Wonderland empty-pool fallback card, community report & 3-strike auto-hide.

---

## 27. ✅ Master Testing Checklist

- **Visual & Day/Night:** 2.5D composition on desktop/mobile; smooth Day → Sunset → Twilight → Night interpolation; optional geolocation + fallback without permission; `prefers-reduced-motion` and hidden-tab pause.
- **Global UTC Clock:** Identical countdown globally; changing device clock cannot bypass `CLOSED`, `PRE_CHRISTMAS`, `CHRISTMAS_CELEBRATION`, `GIFT_OPENING`, or `ENDED`.
- **Wish Submission & Moderation:** Name (`2–30`) and wish (`5–350`) validation; Persian, English, and Finglish profanity + obfuscation caught; harmless words not falsely blocked; rejected wishes block signature animation and create zero DB rows; duplicate submissions rejected.
- **Gift Opening:** Locked before Dec 26; 1 gift per visitor; own gift visible with `"Your Wish"` badge but unopenable; concurrent clicks safely resolved (`409`); opened gifts disappear globally; fallback card shown if pool empties; 3 distinct reports auto-hide a wish.
- **Security & Production:** HMAC cookie integrity verified; Turnstile & rate limits active; iOS Safari music unlock works on `"Enter the Wonderland"`; QR codes & OpenGraph previews verified.

---

## 28. ✨ Final Vision

Christmas Wonderland is a quiet winter story that strangers around the world write together.

Depending on where you live, you enter under sunlit snow, a golden sunset, twilight, or a starry night. You leave one kind wish beneath the shared tree. On **December 25**, the whole world celebrates at the same heartbeat. And starting **December 26**, you return to unwrap a wish left by someone you may never meet.

**Christmas Wonderland is a place where people who may never meet can still share a little Christmas magic.** 🎄🎁❄️
