import React, { useState, useEffect, useMemo } from 'react';

export type CyberPhysicalSubTab =
  | 'overview'
  | 'algorithm'
  | 'ingestion'
  | 'delivery'
  | 'clinical'
  | 'regulatory';

interface CyberPhysicalScienceSubpageProps {
  onOrderClick?: () => void;
  onSimulateSpray?: () => void;
  activeSubTab?: CyberPhysicalSubTab;
  onSubTabChange?: (tab: CyberPhysicalSubTab) => void;
  onCopyDeepLink?: (tab: CyberPhysicalSubTab) => void;
}

type ClearancePaceKey =
  | 'standard'
  | 'slower'
  | 'faster'
  | 'conservative'
  | 'slow_cyp'
  | 'fast_cyp'
  | 'smoker'
  | 'ocs'
  | 'pregnant'
  | 'fluvoxamine';
type DoseFormat = 'spray' | 'gum';

interface DoseEvent {
  id: string;
  time: number;
  mg: number;
  format: DoseFormat;
}

interface ClearanceProfileSpec {
  label: string;
  thalf: number;
  bedCap: number;
  dailyCap: number;
  note: string;
  experimental?: boolean;
  hardStop?: boolean;
}

const CLEARANCE_PROFILES: Record<ClearancePaceKey, ClearanceProfileSpec> = {
  standard: {
    label: 'Standard Clearance Pace',
    thalf: 5.0,
    bedCap: 50,
    dailyCap: 400,
    note: 'Default adult estimated clearance pace (5.0 h half-life). Bedtime estimate target ≤50 mg; configurable daily ceiling 400 mg.',
  },
  slower: {
    label: 'Slower Clearance Pace',
    thalf: 7.5,
    bedCap: 35,
    dailyCap: 400,
    note: 'Slower estimated clearance pace (7.5 h half-life). Tighter 35 mg bedtime estimate target and earlier afternoon cutoff window.',
  },
  faster: {
    label: 'Faster Clearance Pace',
    thalf: 3.0,
    bedCap: 50,
    dailyCap: 400,
    note: 'Faster estimated clearance pace (3.0 h half-life). Clears daytime servings more quickly with lower evening carryover.',
  },
  conservative: {
    label: 'Conservative Wellness Ceiling',
    thalf: 7.5,
    bedCap: 35,
    dailyCap: 200,
    note: 'Lower user-configured daily ceiling (200 mg/day) paired with a 7.5 h clearance estimate and 35 mg bedtime cutoff.',
  },
  slow_cyp: {
    label: 'Slow CYP1A2 Metabolizer (AC/CC · Experimental WIP)',
    thalf: 7.5,
    bedCap: 35,
    dailyCap: 400,
    note: 'Experimental Work in Progress R&D prior: models slower CYP1A2 rs762551 clearance (~7.5 h half-life) with a ≤35 mg bedtime threshold.',
    experimental: true,
  },
  fast_cyp: {
    label: 'Fast CYP1A2 Metabolizer (AA · Experimental WIP)',
    thalf: 3.0,
    bedCap: 50,
    dailyCap: 400,
    note: 'Experimental Work in Progress R&D prior: models rapid CYP1A2 AA clearance (~3.0 h half-life).',
    experimental: true,
  },
  smoker: {
    label: 'Tobacco Smoker (+56% CYP1A2 · Experimental WIP)',
    thalf: 3.2,
    bedCap: 50,
    dailyCap: 400,
    note: 'Experimental Work in Progress R&D prior: polycyclic aromatic hydrocarbons induce CYP1A2 clearance (~30–50% shorter t½).',
    experimental: true,
  },
  ocs: {
    label: 'Estrogen Oral Contraceptives (Experimental WIP)',
    thalf: 7.5,
    bedCap: 35,
    dailyCap: 400,
    note: 'Experimental Work in Progress R&D prior: estrogen-containing OCs competitively inhibit CYP1A2, roughly doubling t½ (~6–10 h).',
    experimental: true,
  },
  pregnant: {
    label: 'Pregnancy / Lactation Cap (Experimental WIP)',
    thalf: 12.0,
    bedCap: 35,
    dailyCap: 200,
    note: 'Experimental Work in Progress R&D prior: models progressive gestational t½ prolongation (10–18 h) and 200 mg/day conservative ceiling.',
    experimental: true,
  },
  fluvoxamine: {
    label: 'Fluvoxamine / Hepatic Impairment (HARD STOP · Experimental WIP)',
    thalf: 36.0,
    bedCap: 25,
    dailyCap: 50,
    note: 'Experimental Work in Progress R&D pharmacological safety prototype: strong CYP1A2 inhibition (fluvoxamine) or cirrhosis can extend t½ to 31–160 h.',
    experimental: true,
    hardStop: true,
  },
};

const PRESETS: Record<'classic' | 'microdose' | 'gum' | 'preworkout', Omit<DoseEvent, 'id'>[]> = {
  classic: [
    { time: 8.0, mg: 200, format: 'spray' },
    { time: 15.0, mg: 150, format: 'spray' },
  ],
  microdose: [
    { time: 7.5, mg: 35, format: 'spray' },
    { time: 8.75, mg: 35, format: 'spray' },
    { time: 10.0, mg: 35, format: 'spray' },
    { time: 11.25, mg: 35, format: 'spray' },
    { time: 12.5, mg: 35, format: 'spray' },
  ],
  gum: [
    { time: 8.0, mg: 40, format: 'gum' },
    { time: 10.5, mg: 40, format: 'gum' },
    { time: 13.0, mg: 40, format: 'gum' },
  ],
  preworkout: [
    { time: 8.0, mg: 100, format: 'spray' },
    { time: 17.0, mg: 250, format: 'spray' },
  ],
};

const EVIDENCE_CALIBRATIONS = [
  {
    id: 0,
    shortTitle: '1. Spray Kinetics',
    status: 'LIVE IN V1',
    title: 'Calibrate Metered 10 mg Spray Positioning to 2025 Research',
    domain: 'Published Crossover Research · McCarthy et al. (2025)',
    finding:
      'Orally ingested caffeine already has high oral availability (~99%, Vd ≈ 0.67 L/kg or ~46.9 L in a 70 kg adult). A February 2025 randomized crossover study (McCarthy et al., n = 14, 60 mg) using repeated serum sampling showed commercial oral caffeine sprays exhibit a similar blood Tmax (~90 min, p = 0.06) to coffee and energy drinks because liquid mist is swallowed rapidly (kₐ = 2.06 /h). (Serum/plasma mg/L modeling: experimental work in progress.)',
    engineering:
      'Position Hummingbird Fuel honestly around exact 10 mg/actuation dose determinism (eliminating retail coffee’s 8–9× variance), zero sugar or liquid bloat, portability, and a sealed 500 mg max bottle payload. When faster ~10–15 min onset is desired, caffeinated chewing gum chewed ≥5 min (kₐ = 3.21 /h, ~85% release in 5 min) offers quicker buccal release.',
  },
  {
    id: 1,
    shortTitle: '2. Timing & Sport',
    status: 'LIVE IN V1',
    title: 'Evidence-Based Morning Timing & Evening Workout Trade-Offs',
    domain: 'Circadian Wellness Literature · Antonio et al. (2024) & ISSN (2021)',
    finding:
      'Antonio et al. (2024 JISSN) found the viral advice to delay morning caffeine 90–120 minutes after waking lacks strong empirical support and can push afternoon servings closer to bedtime. Separately, ISSN (Guest et al., 2021) notes common pre-workout servings of 2–6 mg/kg, yet a 250 mg serving at 17:00 still leaves high estimated caffeine remaining at 23:00.',
    engineering:
      'In V1 on Android & Wear OS, the deterministic Kotlin estimator tracks your estimated caffeine remaining in real time against your configurable bedtime cutoff (timezone & DST-safe) so you can front-load daytime servings and see the bedtime impact of late workouts before logging.',
  },
  {
    id: 2,
    shortTitle: '3. Wellness Scope',
    status: 'LIVE IN V1',
    title: 'Strict Offline-First Personal Wellness Scope & Privacy Wall',
    domain: 'Google Play Health Policy · FDA Jan 2026 General Wellness Guidance',
    finding:
      'FDA’s January 2026 General Wellness guidance keeps non-invasive personal wellness estimators outside medical-device scope when restricted to healthy-lifestyle awareness (daytime energy awareness, hydration/intake logging, and evening wind-down)—explicitly excluding invasive sensors (e.g., microneedles) and clinical disease claims (insomnia, ADHD, chronic fatigue). (Clinical/pharmacological decision-support prototypes are kept strictly separate as Experimental Work in Progress.)',
    engineering:
      'GoSwift / Hummingbird Fuel (com.zoewave.probase.goswift) runs offline-first in local Room + DataStore storage with Leave-No-Trace backup exclusion. Our bounded advisory layer (CaffeineAdvisoryAiService) sits behind a strict Privacy Wall—isolated from raw Health Connect records and unable to override deterministic Kotlin ceiling/decay math.',
  },
  {
    id: 3,
    shortTitle: '4. Fast Logging UX',
    status: 'V1 LIVE + ROADMAP',
    title: 'Eliminate Logging Friction with 1-Tap Capture & Future Triggers',
    domain: 'Human-Factors Telemetry · Nutrola Jan 2026 Cohort (n = 12,400)',
    finding:
      'Manual intake logging erodes daily consistency: observational cohort data across 12,400 nutrition-app users (Nutrola, Jan 2026) showed each +1 minute of logging time correlated with an ~8 percentage-point drop in 30-day retention, whereas quick capture modalities retained 2.2×–2.5× higher.',
    engineering:
      'LIVE IN V1: Fast 1-tap shot & hydration logging directly on Android phone and Pixel Watch / Wear OS. ROADMAP: Lock Screen triggers, passive NFC bottle taps, on-device barcode scanning, and multimodal photo/voice capture.',
  },
];

const RETENTION_BARS = [
  { label: 'Manual Entry (>60s)', value: 1.0, color: '#8d90a5', note: 'Baseline manual search & form input' },
  { label: '14s Voice Log (Roadmap)', value: 2.2, color: '#ffb77f', note: 'Planned on-device voice parsing' },
  { label: '8s Photo / Barcode (Roadmap)', value: 2.5, color: '#ff5a1f', note: 'Planned cup, can & barcode capture' },
  { label: '1-Tap Phone / Wear OS (LIVE V1)', value: 2.9, color: '#34d399', note: 'Available now on Android & Pixel Watch' },
];

const CLEARANCE_PACE_TABLE = [
  {
    profile: 'Standard Adult Wellness Pace',
    halfLife: '~5.0 h (default estimate)',
    bedTarget: '≤50 mg est. remaining at bedtime',
    ceiling: 'Configurable (default ≤400 mg / 24h)',
    status: 'LIVE IN V1',
  },
  {
    profile: 'Slower Estimated Clearance',
    halfLife: '~7.5 h (user-selected preset)',
    bedTarget: '≤35 mg est. remaining at bedtime',
    ceiling: 'Earlier afternoon cutoff (~9–10.5 h pre-bed)',
    status: 'LIVE IN V1',
  },
  {
    profile: 'Faster Estimated Clearance',
    halfLife: '~3.0 h (user-selected preset)',
    bedTarget: '≤50 mg est. remaining at bedtime',
    ceiling: 'Configurable (default ≤400 mg / 24h)',
    status: 'LIVE IN V1',
  },
  {
    profile: 'Conservative Personal Ceiling',
    halfLife: 'User-selected pace',
    bedTarget: '≤35 mg est. remaining at bedtime',
    ceiling: 'Custom ceiling (e.g., 100–200 mg / 24h)',
    status: 'LIVE IN V1',
  },
  {
    profile: 'Adaptive Bayesian Clearance',
    halfLife: 'Learns personalized estimated clearance rate',
    bedTarget: 'Auto-tuned over 14–28 nights of wearable context',
    ceiling: 'Never overrides user-configured hard ceiling',
    status: 'ROADMAP',
  },
];

const CYP1A2_MODIFIERS_EXPERIMENTAL = [
  {
    factor: 'CYP1A2 rs762551 (Fast AA vs. Slow AC/CC)',
    impact: 't½ ~3.0–4.5 h (AA) vs. ~6.0–9.5 h (AC/CC)',
    mechanism: 'Hepatic cytochrome P450 1A2 mediates >95% of caffeine demethylation to paraxanthine.',
    researchControl: 'Informed Bayesian prior shift; tighter ≤35 mg bedtime estimate cap for slow-clearance priors.',
  },
  {
    factor: 'ADORA2A rs5751876 & ADA rs73598374',
    impact: 'Heightened anxiety/sleep-disruption sensitivity (TT genotype)',
    mechanism: 'Altered adenosine A2A receptor binding and adenosine deaminase clearance independent of plasma t½.',
    researchControl: 'Lowers experimental comfort ceiling and evening sensitivity weighting in R&D prototypes.',
  },
  {
    factor: 'Cigarette / Tobacco Smoking',
    impact: '−30% to −50% t½ (clearance accelerated ~+56%)',
    mechanism: 'Polycyclic aromatic hydrocarbons strongly induce hepatic CYP1A2 transcription.',
    researchControl: 'Shifts experimental prior toward ~3.0–3.5 h; warns of acute clearance slowdown upon cessation.',
  },
  {
    factor: 'Estrogen Oral Contraceptives',
    impact: '~2× t½ prolongation (typical ~6–10 h)',
    mechanism: 'Ethinyl estradiol competitively inhibits hepatic CYP1A2 enzymatic activity.',
    researchControl: 'Shifts experimental prior to ~7.5 h with earlier afternoon cutoff window.',
  },
  {
    factor: 'Pregnancy / Lactation',
    impact: 't½ extends to 10–18 h (3rd trimester)',
    mechanism: 'Progressive gestational CYP1A2 suppression + placental transfer with absent fetal CYP1A2.',
    researchControl: 'Hard experimental ceiling ≤200 mg/day (ACOG/EFSA reference) with conservative cutoff.',
  },
  {
    factor: 'CYP1A2 Inhibitors (Fluvoxamine, Fluoroquinolones, Mexiletine)',
    impact: '5×–10× clearance collapse (t½ up to 31–56+ h)',
    mechanism: 'Potent mechanism-based or competitive blockade of hepatic CYP1A2.',
    researchControl: 'Experimental 4-Gate HARD STOP prototype blocking automated dosing guidance.',
  },
  {
    factor: 'Chronic Hepatic Impairment / Cirrhosis',
    impact: 't½ prolonged up to 50–160+ h',
    mechanism: 'Severely reduced functional hepatocyte clearance capacity.',
    researchControl: 'Experimental 4-Gate HARD STOP prototype; excludes automated kinetic projection.',
  },
];

interface WearablePlatformRow {
  name: string;
  status: 'LIVE IN V1' | 'ROADMAP';
  path: string;
  metrics: string;
  notes: string;
}

const WEARABLES_MATRIX: WearablePlatformRow[] = [
  {
    name: 'Android Health Connect (Android 14+ / minSdk 34)',
    status: 'LIVE IN V1',
    path: 'Native On-Device Health Connect SDK',
    metrics:
      '30-day foreground read window: Sleep, HRV, Heart Rate, Steps, Hydration, Nutrition · Write support: Hydration & Nutrition',
    notes:
      'Available now in V1 (com.zoewave.probase.goswift). Local-only processing in Room + DataStore with explicit user permission controls and Leave-No-Trace backup exclusion. Zero cloud account required.',
  },
  {
    name: 'Wear OS & Pixel Watch Companion',
    status: 'LIVE IN V1',
    path: 'Native Wear OS App (minSdk 34)',
    metrics: 'Fast 1-tap shot & hydration logging, live estimated caffeine remaining & bedtime cutoff glances',
    notes:
      'Available now in V1. Syncs locally with the Android phone app so microdose and hydration entries update your timezone- and DST-safe Kotlin decay curve in seconds.',
  },
  {
    name: 'Apple Watch & iPhone (HealthKit)',
    status: 'ROADMAP',
    path: 'Native iOS / watchOS HealthKit (Planned)',
    metrics: 'Sleep sessions, resting HR, HRV, workouts, and watchOS complication glances',
    notes:
      'Planned for V2 cross-platform expansion alongside Live Activities and WidgetKit timelines. Will maintain strict on-device privacy isolation (never storing HealthKit records in CloudKit).',
  },
  {
    name: 'Oura Ring (API v2)',
    status: 'ROADMAP',
    path: 'Oura API v2 OAuth 2.0 PKCE (Planned)',
    metrics: 'Sleep duration, sleep efficiency, overnight RMSSD HRV trends, lowest HR, readiness context',
    notes:
      'Planned as part of our expansion to 6 wearable platforms—supporting long-horizon 21-day RMSSD trend scoring with user-consented sync.',
  },
  {
    name: 'WHOOP (API v2)',
    status: 'ROADMAP',
    path: 'WHOOP API v2 Webhooks (Planned)',
    metrics: 'Sleep performance, recovery context, overnight RMSSD HRV, resting HR, and strain',
    notes:
      'Planned as part of our 6-platform wearable expansion with signed webhook verification and within-device HRV normalization.',
  },
  {
    name: 'Garmin Connect & Google Health API',
    status: 'ROADMAP',
    path: 'Garmin Connect PKCE / Google Health API (Planned)',
    metrics: 'Sleep summaries, overnight HRV, Body Battery / stress context, and workout sessions',
    notes:
      'Planned direct integrations completing the 6-wearable ecosystem alongside native Android Health Connect fallback.',
  },
];

interface ArchStage {
  tag: string;
  status: 'LIVE IN V1' | 'LIVE IN V1 → ROADMAP' | 'ROADMAP';
  short: string;
  sub: string;
  title: string;
  liveBullets: string[];
  roadmapBullets: string[];
}

const ARCH_STAGES: ArchStage[] = [
  {
    tag: 'STAGE 01 · MOBILE & STORAGE',
    status: 'LIVE IN V1 → ROADMAP',
    short: 'Android + Wear OS Core',
    sub: 'V1: Kotlin + Room/DataStore · Roadmap: iOS + Rust UniFFI',
    title: 'Stage 1: Offline-First Mobile Client & Local Storage',
    liveBullets: [
      'LIVE IN V1: Native Android & Wear OS apps (minSdk 34) with offline-first Room + DataStore storage and zero cloud account required.',
      'LIVE IN V1: Fast 1-tap shot & hydration logging on Android phone and Pixel Watch / Wear OS with Leave-No-Trace backup exclusion.',
    ],
    roadmapBullets: [
      'ROADMAP: Native iOS app, Apple Watch companion, Live Activities (8h fuel window), and WidgetKit timelines.',
      'ROADMAP: Lock Screen, passive NFC bottle tap, and barcode scanning quick-log triggers.',
    ],
  },
  {
    tag: 'STAGE 02 · ESTIMATION CORE',
    status: 'LIVE IN V1 → ROADMAP',
    short: 'Deterministic Decay Engine',
    sub: 'V1: Kotlin Decay Engine · Roadmap: Shared Rust Core',
    title: 'Stage 2: Deterministic Caffeine Decay & Guardrail Engine',
    liveBullets: [
      'LIVE IN V1: Deterministic on-device Kotlin pharmacokinetic decay engine calculating real-time estimated caffeine remaining and bedtime cutoff (timezone & DST-safe).',
      'LIVE IN V1: Configurable daily ceiling and bedtime cutoff guardrails stored and enforced locally on-device.',
    ],
    roadmapBullets: [
      'ROADMAP: Shared Rust core (hbf-core / hbf-ffi via Mozilla UniFFI) uniting Android & iOS with multi-dose Bateman absorption and Borbély–UMP alertness modeling.',
      'ROADMAP: Constrained microdose schedule optimization with zero mathematical drift across devices.',
    ],
  },
  {
    tag: 'STAGE 03 · HEALTH TRACKERS',
    status: 'LIVE IN V1 → ROADMAP',
    short: 'Wearable Context Sync',
    sub: 'V1: Health Connect (30d Local) · Roadmap: 6 Platforms',
    title: 'Stage 3: Health Connect Local Ingestion & Multi-Wearable Expansion',
    liveBullets: [
      'LIVE IN V1: Direct Android Health Connect integration with 30-day foreground read window (Sleep, HRV, Heart Rate, Steps, Hydration, Nutrition) and write support for Hydration & Nutrition.',
      'LIVE IN V1: Local-only processing with granular user permission controls and Leave-No-Trace backup exclusion.',
    ],
    roadmapBullets: [
      'ROADMAP: Apple HealthKit plus direct Oura v2, WHOOP v2, Garmin Connect, and Google Health API integrations (Expanding to 6 Wearable Platforms).',
      'ROADMAP: Long-horizon 21-day within-device RMSSD/SDNN trend scoring (never merging SDNN and RMSSD across devices) and objective sleep-perception gap analysis.',
    ],
  },
  {
    tag: 'STAGE 04 · AI ADVISORY',
    status: 'LIVE IN V1 → ROADMAP',
    short: 'Privacy-Walled AI Layer',
    sub: 'V1: CaffeineAdvisoryAiService · Roadmap: Bayesian + Local LLM',
    title: 'Stage 4: Privacy-Walled AI Advisory & Future Adaptive Personalization',
    liveBullets: [
      'LIVE IN V1: Bounded CaffeineAdvisoryAiService with deterministic fallback translates daily caffeine estimates into concise, readable wellness guidance.',
      'LIVE IN V1 (Strict Privacy Wall): AI advisory is architecturally isolated from raw Health Connect records and can never override deterministic Kotlin ceiling or decay math.',
    ],
    roadmapBullets: [
      'ROADMAP: Adaptive Bayesian (Student-t) personalization learning individual estimated clearance rates over 14–28 nights.',
      'ROADMAP: Contextual Bandit timing recommendations and expanded on-device local LLM summaries.',
    ],
  },
];

const COMPLIANCE_ITEMS = [
  {
    category: 'live',
    status: 'LIVE IN V1',
    regime: 'Google Play Health Apps Policy & Android Health Connect (V1)',
    trigger:
      'Android release (com.zoewave.probase.goswift, minSdk 34) uses Health Connect foreground reads and must maintain strict permission minimization, Leave-No-Trace privacy, and non-medical wellness framing.',
    control:
      '30-day foreground read window strictly limited to Sleep, HRV, Heart Rate, Steps, Hydration, and Nutrition (write support for Hydration & Nutrition). Local-only Room + DataStore storage, backup exclusion enabled, zero cloud account required, and clear non-medical disclaimer.',
  },
  {
    category: 'live',
    status: 'LIVE IN V1',
    regime: 'AI Privacy Wall & Deterministic Isolation Invariant (V1)',
    trigger:
      'Wellness apps incorporating AI summaries must prevent raw biometric record exfiltration and ensure probabilistic models cannot alter safety-critical ceilings or timing math.',
    control:
      'CaffeineAdvisoryAiService is architecturally walled off from raw Health Connect records, operates with a guaranteed deterministic fallback, and cannot override local Kotlin daily ceiling or bedtime cutoff math.',
  },
  {
    category: 'live',
    status: 'LIVE IN V1',
    regime: 'FDA General Wellness Policy (Jan 2026) — Non-Medical Scope',
    trigger:
      'Personal wellness estimators remain outside medical-device classification strictly when limited to healthy-lifestyle awareness and general wellness.',
    control:
      'All copy and outputs are strictly framed around estimated caffeine remaining, hydration logging, daytime focus awareness, and evening wind-down. The app is not a medical device and does not diagnose, treat, cure, or prevent any condition.',
  },
  {
    category: 'live',
    status: 'LIVE IN V1',
    regime: 'Physical Microdose Spray Labeling & DSHEA Payload Cap',
    trigger:
      'FDA 2018 Highly Concentrated Caffeine Guidance and DSHEA 21 CFR § 101.36 require conservative consumer packaging and clear per-serving labeling.',
    control:
      'Sealed, non-refillable 10 mg metered pocket actuator capped at 500 mg maximum total bottle payload (50 sprays), opaque child-resistant packaging, and DSHEA Supplement Facts labeling.',
  },
  {
    category: 'roadmap',
    status: 'ROADMAP',
    regime: 'Apple App Store Guideline 5.1.3 & HealthKit Isolation (V2)',
    trigger:
      'Planned iOS / Apple Watch release will prohibit storing HealthKit data in CloudKit (5.1.3(ii)) and require explicit consent before any external AI processing.',
    control:
      'Planned iOS client will mirror Android’s local-first architecture—keeping raw HealthKit records strictly on-device (never CloudKit) and expanding on-device local LLM summaries.',
  },
  {
    category: 'roadmap',
    status: 'ROADMAP',
    regime: 'Multi-Wearable OAuth Consent & Data Deletion Controls (V2/V3)',
    trigger:
      'Future cloud-synced wearable integrations (Oura v2, WHOOP v2, Garmin) trigger strict consent and cross-provider deletion workflows.',
    control:
      'Planned non-dismissible per-provider consent dialogs, zero third-party ad/tracking SDKs, and 1-click full data purge cascading to all connected provider registrations.',
  },
  {
    category: 'experimental',
    status: 'EXPERIMENTAL WORK IN PROGRESS',
    regime: 'EU MDR Annex VIII Rule 11 & EU AI Act (International R&D Scope)',
    trigger:
      'Any future software feature providing diagnostic or clinical risk/treatment recommendations in the EU risks Class IIa SaMD classification under MDR Rule 11 and EU AI Act obligations.',
    control:
      'Tracked as Experimental Work in Progress R&D governance: V1 remains strictly non-medical personal wellness with zero diagnostic or therapeutic claims; any future clinical/pharmacological module would undergo formal conformity assessment.',
  },
  {
    category: 'experimental',
    status: 'EXPERIMENTAL WORK IN PROGRESS',
    regime: 'FTC Health Breach Notification Rule (2024 Final Rule)',
    trigger:
      'Expanded FTC HBNR covers non-HIPAA wellness apps that share identifiable health telemetry with unauthorized third parties or advertising SDKs.',
    control:
      'Tracked alongside V1 Leave-No-Trace design (zero ad/analytics SDKs, local-only Room storage); future cloud-synced wearable R&D architecture enforces zero third-party telemetry sharing and breach-response logging.',
  },
  {
    category: 'experimental',
    status: 'EXPERIMENTAL WORK IN PROGRESS',
    regime: 'GDPR Article 9 & Washington MHMDA (Biometric Privacy R&D)',
    trigger:
      'Processing special-category biometric/sleep data or future physiological/CYP1A2 research priors requires explicit opt-in consent, data minimization, and verifiable right-to-erasure.',
    control:
      'Experimental Work in Progress privacy blueprint: strict opt-in consent gates, on-device storage isolation, and automated full-account cryptographic purge for any future cloud-connected research tier.',
  },
];

const BAYES_SLOW_MULTI = [
  5.0, 5.65, 6.18, 6.5, 6.62, 6.71, 6.68, 6.79, 6.86, 6.91, 6.88, 6.95, 7.01, 7.04, 7.02, 7.07, 7.1, 7.12, 7.09, 7.13,
  7.15, 7.16, 7.14, 7.17, 7.18, 7.18, 7.19, 7.19, 7.2,
];
const BAYES_SLOW_HRV = [
  5.0, 5.18, 5.34, 5.49, 5.61, 5.55, 5.72, 5.84, 5.93, 5.88, 6.02, 6.11, 6.19, 6.14, 6.25, 6.33, 6.4, 6.36, 6.45, 6.51,
  6.56, 6.53, 6.6, 6.64, 6.68, 6.66, 6.71, 6.74, 6.76,
];
const BAYES_FAST_MULTI = [
  5.0, 4.35, 3.88, 3.62, 3.51, 3.44, 3.47, 3.39, 3.35, 3.32, 3.34, 3.29, 3.27, 3.25, 3.26, 3.24, 3.23, 3.22, 3.24, 3.22,
  3.21, 3.21, 3.22, 3.21, 3.2, 3.2, 3.2, 3.2, 3.2,
];
const BAYES_FAST_HRV = [
  5.0, 4.78, 4.58, 4.41, 4.28, 4.34, 4.19, 4.08, 3.99, 4.04, 3.92, 3.84, 3.78, 3.82, 3.74, 3.68, 3.63, 3.66, 3.6, 3.56,
  3.52, 3.55, 3.5, 3.47, 3.45, 3.46, 3.43, 3.41, 3.4,
];

const PSG_BLINDSPOT = [
  { label: '400 mg @ 12h Pre-Bed', objective: -14.5, subjective: -1.2 },
  { label: '400 mg @ 8h Pre-Bed', objective: -19.2, subjective: -3.5 },
  { label: '400 mg @ 4h Pre-Bed', objective: -26.8, subjective: -34.0 },
];

function formatHour(h: number): string {
  const wrapped = ((h % 24) + 24) % 24;
  const hh = Math.floor(wrapped);
  const mm = Math.round((wrapped - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function computeBatemanLoad(t: number, doses: DoseEvent[], thalf: number): number {
  const ke = Math.log(2) / thalf;
  let total = 0;
  for (let i = 0; i < doses.length; i++) {
    const d = doses[i];
    if (t >= d.time) {
      const dt = t - d.time;
      const ka = d.format === 'gum' ? 3.21 : 2.06;
      const F = d.format === 'gum' ? 0.72 : 0.99;
      const factor = (F * d.mg * ka) / (ka - ke);
      const val = factor * (Math.exp(-ke * dt) - Math.exp(-ka * dt));
      if (val > 0) total += val;
    }
  }
  return total;
}

function computeAlertnessScore(t: number, activeMg: number, sleepHours: number): number {
  const wakeTime = 7.0;
  const hrsAwake = Math.max(0, t - wakeTime);
  const sleepDebtFactor = Math.max(0, (7.5 - sleepHours) * 0.085);
  const sWake = 1 - (0.68 - sleepDebtFactor) * Math.exp(-hrsAwake / 18.2);
  const circadian =
    0.14 * Math.cos((2 * Math.PI * (t - 16.5)) / 24) - 0.06 * Math.cos((4 * Math.PI * (t - 14.5)) / 24);
  const baselineImpairment = Math.max(0.12, Math.min(0.95, 0.58 * sWake - circadian + 0.18));
  const cConc = activeMg / 46.9;
  const gPd = 1 / (1 + 0.42 * cConc);
  const pImpairment = baselineImpairment * gPd;
  return Math.max(15, Math.min(99, (1 - pImpairment * 0.78) * 100));
}

function normalizeTab(tab?: CyberPhysicalSubTab): Exclude<CyberPhysicalSubTab, 'clinical'> {
  if (!tab || tab === 'clinical') return tab === 'clinical' ? 'ingestion' : 'overview';
  return tab;
}

export const CyberPhysicalScienceSubpage: React.FC<CyberPhysicalScienceSubpageProps> = ({
  onOrderClick,
  onSimulateSpray,
  activeSubTab: propSubTab,
  onSubTabChange,
  onCopyDeepLink,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<Exclude<CyberPhysicalSubTab, 'clinical'>>(() =>
    normalizeTab(propSubTab)
  );

  useEffect(() => {
    const normalized = normalizeTab(propSubTab);
    if (normalized !== activeSubTab) {
      setActiveSubTab(normalized);
    }
  }, [propSubTab]);

  const handleSelectTab = (tab: Exclude<CyberPhysicalSubTab, 'clinical'>) => {
    setActiveSubTab(tab);
    onSubTabChange?.(tab);
  };

  // Tab 1: Evidence calibration selector
  const [selectedCalibration, setSelectedCalibration] = useState<number>(0);

  // Tab 2: Interactive Bateman PK/PD + Borbely-UMP Roadmap Preview Simulator state
  const [simProfile, setSimProfile] = useState<ClearancePaceKey>('slower');
  const [simSleepHours, setSimSleepHours] = useState<number>(6.0);
  const [activePreset, setActivePreset] = useState<'classic' | 'microdose' | 'gum' | 'preworkout' | 'custom'>('microdose');
  const [doses, setDoses] = useState<DoseEvent[]>(() =>
    PRESETS.microdose.map((d, i) => ({ ...d, id: `init-${i}` }))
  );
  const [newDoseTime, setNewDoseTime] = useState<number>(13.0);
  const [newDoseMg, setNewDoseMg] = useState<number>(35);
  const [newDoseFormat, setNewDoseFormat] = useState<DoseFormat>('spray');
  const [hoverPkIdx, setHoverPkIdx] = useState<number | null>(null);

  // Tab 3: Adaptive clearance preview & hover state
  const [bayesTarget, setBayesTarget] = useState<'slow' | 'fast'>('slow');
  const [hoverBayesDay, setHoverBayesDay] = useState<number | null>(null);

  // Tab 4: 4-Stage architecture inspector
  const [activeArchStage, setActiveArchStage] = useState<number>(0);

  // Tab 5: Live V1 Configurable Guardrail & Privacy-Wall Tester + Experimental 4-Gate R&D Tester + Compliance Filter
  const [dailyCeilingMg, setDailyCeilingMg] = useState<number>(400);
  const [plannedIntakeMg, setPlannedIntakeMg] = useState<number>(220);
  const [bedtimeTargetMg, setBedtimeTargetMg] = useState<35 | 50>(50);
  const [hoursBeforeBed, setHoursBeforeBed] = useState<number>(9);
  const [expAge, setExpAge] = useState<number>(32);
  const [expPlannedMg, setExpPlannedMg] = useState<number>(220);
  const [expCondition, setExpCondition] = useState<'none' | 'pregnant' | 'inhibitor' | 'hepatic'>('none');
  const [complianceFilter, setComplianceFilter] = useState<'all' | 'live' | 'roadmap' | 'experimental'>('all');

  const applyPreset = (key: 'classic' | 'microdose' | 'gum' | 'preworkout') => {
    setActivePreset(key);
    setDoses(PRESETS[key].map((d, i) => ({ ...d, id: `${key}-${i}-${Date.now()}` })));
  };

  const handleAddDose = () => {
    setActivePreset('custom');
    setDoses((prev) =>
      [...prev, { id: `custom-${Date.now()}`, time: newDoseTime, mg: newDoseMg, format: newDoseFormat }].sort(
        (a, b) => a.time - b.time
      )
    );
  };

  const handleRemoveDose = (id: string) => {
    setActivePreset('custom');
    setDoses((prev) => prev.filter((d) => d.id !== id));
  };

  // Run 20-hour Bateman + Borbely-UMP Roadmap Preview simulation (06:00 -> 02:00 next day, 15-min steps)
  const simResult = useMemo(() => {
    const profile = CLEARANCE_PROFILES[simProfile];
    const points: { t: number; label: string; mg: number; cp: number; alertness: number }[] = [];

    let peakMg = 0;
    let workdaySteps = 0;
    let optimalSteps = 0;
    let jitterSteps = 0;

    for (let t = 6.0; t <= 26.001; t += 0.25) {
      const mg = computeBatemanLoad(t, doses, profile.thalf);
      const alertness = computeAlertnessScore(t, mg, simSleepHours);
      points.push({
        t,
        label: formatHour(t),
        mg,
        cp: mg / 46.9,
        alertness,
      });

      if (mg > peakMg) peakMg = mg;
      if (t >= 8.0 && t <= 18.0) {
        workdaySteps++;
        if (mg > 180) jitterSteps++;
        if (alertness >= 74 && mg <= 180) optimalSteps++;
      }
    }

    const bedMg = computeBatemanLoad(23.0, doses, profile.thalf);
    const peakCp = peakMg / 46.9;
    const bedCp = bedMg / 46.9;
    const optimalPct = workdaySteps > 0 ? (optimalSteps / workdaySteps) * 100 : 0;
    const jitterPct = workdaySteps > 0 ? (jitterSteps / workdaySteps) * 100 : 0;
    const totalMg = doses.reduce((sum, d) => sum + d.mg, 0);
    const lateBolus = doses.some((d) => d.time >= 20.0 || (d.time >= 17.0 && d.mg >= 150));

    return { profile, points, peakMg, peakCp, bedMg, bedCp, optimalPct, jitterPct, totalMg, lateBolus };
  }, [simProfile, simSleepHours, doses]);

  const guardrailEvaluation = useMemo(() => {
    const estRemainingAtBed = plannedIntakeMg * Math.pow(0.5, hoursBeforeBed / 5.0);
    if (plannedIntakeMg > dailyCeilingMg) {
      return {
        tone: 'stop' as const,
        heading: 'Configurable Daily Ceiling Reached (Kotlin Core Guardrail)',
        detail: `Planned 24h total (${plannedIntakeMg} mg) exceeds your locally configured daily ceiling (${dailyCeilingMg} mg). The deterministic Kotlin engine flags the cap locally; CaffeineAdvisoryAiService cannot override this limit.`,
        estRemainingAtBed,
      };
    }
    if (hoursBeforeBed < 3) {
      return {
        tone: 'caution' as const,
        heading: 'Inside 3-Hour Bedtime Cutoff Window',
        detail: `Logging caffeine ${hoursBeforeBed}h before bedtime leaves an estimated ${estRemainingAtBed.toFixed(1)} mg remaining at bed and may delay evening wind-down. The deterministic estimator recommends holding further servings until morning.`,
        estRemainingAtBed,
      };
    }
    if (estRemainingAtBed > bedtimeTargetMg) {
      return {
        tone: 'caution' as const,
        heading: `Estimated Bedtime Level Exceeds Target (>${bedtimeTargetMg} mg)`,
        detail: `At ${hoursBeforeBed}h before bed, estimated caffeine remaining at bedtime is ~${estRemainingAtBed.toFixed(1)} mg vs. your ≤${bedtimeTargetMg} mg bedtime target. Consider smaller 10 mg servings or an earlier cutoff.`,
        estRemainingAtBed,
      };
    }
    return {
      tone: 'pass' as const,
      heading: 'Within Configurable Daily Ceiling & Bedtime Cutoff',
      detail: `Planned intake (${plannedIntakeMg} mg / ${dailyCeilingMg} mg ceiling) clears to ~${estRemainingAtBed.toFixed(1)} mg estimated caffeine remaining by bedtime (≤${bedtimeTargetMg} mg target). All calculations run offline-first on-device with Health Connect data strictly isolated from AI advisory.`,
      estRemainingAtBed,
    };
  }, [dailyCeilingMg, plannedIntakeMg, bedtimeTargetMg, hoursBeforeBed]);

  const experimentalGateEvaluation = useMemo(() => {
    if (expAge < 18) {
      return {
        tone: 'stop' as const,
        heading: 'Gate 1 Triggered — Age < 18 Hard Exclusion (Experimental WIP)',
        detail:
          'Experimental pediatric/adolescent safety prototype blocks automated caffeine dosing protocols for users under 18.',
      };
    }
    if (expCondition === 'inhibitor') {
      return {
        tone: 'stop' as const,
        heading: 'Gate 3 Triggered — Strong CYP1A2 Inhibitor Hard Stop (Experimental WIP)',
        detail:
          'Fluvoxamine, fluoroquinolones (e.g., ciprofloxacin), and mexiletine can suppress hepatic CYP1A2 clearance 5×–10× (t½ up to 31–56+ h). Experimental prototype suspends automated dosing and advises clinician review.',
      };
    }
    if (expCondition === 'hepatic') {
      return {
        tone: 'stop' as const,
        heading: 'Gate 4 Triggered — Chronic Hepatic Impairment Hard Stop (Experimental WIP)',
        detail:
          'Moderate-to-severe liver impairment/cirrhosis can extend caffeine half-life to 50–160+ h. Experimental prototype disables kinetic projections and prompts medical supervision.',
      };
    }
    if (expCondition === 'pregnant') {
      if (expPlannedMg > 200) {
        return {
          tone: 'stop' as const,
          heading: 'Gate 2 Triggered — Pregnancy / Lactation 200 mg Cap Exceeded (Experimental WIP)',
          detail: `Planned 24h intake (${expPlannedMg} mg) exceeds the experimental 200 mg/day gestational ceiling (ACOG/EFSA reference, t½ prolonged to 10–18 h).`,
        };
      }
      return {
        tone: 'caution' as const,
        heading: 'Gate 2 Active — Pregnancy / Lactation 200 mg Ceiling Enforced (Experimental WIP)',
        detail: `Planned 24h intake (${expPlannedMg} mg) stays within the experimental 200 mg/day gestational ceiling with extended half-life prior (12.0 h). Not active in V1 consumer release.`,
      };
    }
    if (expPlannedMg > 400) {
      return {
        tone: 'stop' as const,
        heading: 'Adult 400 mg Reference Ceiling Exceeded (Experimental WIP)',
        detail: `Planned 24h intake (${expPlannedMg} mg) exceeds the 400 mg/day healthy adult reference limit used in our experimental safety engine.`,
      };
    }
    return {
      tone: 'pass' as const,
      heading: 'All 4 Experimental Pharmacological Gates Cleared (R&D Prototype)',
      detail: `Age (${expAge}), planned total (${expPlannedMg} mg ≤ 400 mg), and modifier screen (none selected) pass the experimental 4-gate prototype. This module is Experimental Work in Progress and not part of V1.`,
    };
  }, [expAge, expPlannedMg, expCondition]);

  const filteredCompliance = useMemo(() => {
    if (complianceFilter === 'all') return COMPLIANCE_ITEMS;
    return COMPLIANCE_ITEMS.filter((c) => c.category === complianceFilter);
  }, [complianceFilter]);

  const bayesSeries = useMemo(() => {
    return bayesTarget === 'slow'
      ? {
          multi: BAYES_SLOW_MULTI,
          hrv: BAYES_SLOW_HRV,
          trueVal: 7.2,
          takeaway:
            'Roadmap Preview — Slower Clearance Convergence (Target 7.2 h): Planned heavy-tailed Student-t (ν = 3) personalization learns an individual’s personalized estimated clearance rate over 14–28 nights while resisting noisy outlier nights (travel, stress, late meals).',
        }
      : {
          multi: BAYES_FAST_MULTI,
          hrv: BAYES_FAST_HRV,
          trueVal: 3.2,
          takeaway:
            'Roadmap Preview — Faster Clearance Convergence (Target 3.2 h): Over 14–28 nights of wearable sleep and daytime context, the planned Bayesian estimator refines the user’s personalized estimated clearance rate without ever overriding user-configured hard ceilings.',
        };
  }, [bayesTarget]);

  const sleepDebtTag =
    simSleepHours <= 5.5 ? 'Short Sleep' : simSleepHours <= 6.5 ? 'Moderate Sleep' : 'Well-Rested';

  // SVG Geometry Helpers for PK Chart
  const pkW = 720;
  const pkH = 260;
  const pkPad = { top: 18, right: 44, bottom: 28, left: 44 };
  const pkPlotW = pkW - pkPad.left - pkPad.right;
  const pkPlotH = pkH - pkPad.top - pkPad.bottom;
  const pkMaxMg = Math.max(300, Math.ceil((simResult.peakMg + 20) / 40) * 40);

  const pkX = (idx: number) => pkPad.left + (idx / (simResult.points.length - 1)) * pkPlotW;
  const pkYMg = (mg: number) => pkPad.top + pkPlotH - (Math.min(pkMaxMg, mg) / pkMaxMg) * pkPlotH;
  const pkYAlert = (a: number) => pkPad.top + pkPlotH - ((Math.max(20, Math.min(100, a)) - 20) / 80) * pkPlotH;

  const pkMgPath = simResult.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${pkX(i).toFixed(1)} ${pkYMg(p.mg).toFixed(1)}`)
    .join(' ');
  const pkMgArea = `${pkMgPath} L ${pkX(simResult.points.length - 1).toFixed(1)} ${(pkPad.top + pkPlotH).toFixed(1)} L ${pkX(0).toFixed(1)} ${(pkPad.top + pkPlotH).toFixed(1)} Z`;
  const pkAlertPath = simResult.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${pkX(i).toFixed(1)} ${pkYAlert(p.alertness).toFixed(1)}`)
    .join(' ');
  const bedtimeIdx = simResult.points.findIndex((p) => Math.abs(p.t - 23.0) < 0.01);

  // SVG Geometry Helpers for Bayesian Chart
  const bW = 640;
  const bH = 230;
  const bPad = { top: 16, right: 20, bottom: 28, left: 42 };
  const bPlotW = bW - bPad.left - bPad.right;
  const bPlotH = bH - bPad.top - bPad.bottom;
  const bX = (day: number) => bPad.left + (day / 28) * bPlotW;
  const bY = (val: number) => bPad.top + bPlotH - ((val - 2.5) / 5.5) * bPlotH;

  const bMultiPath = bayesSeries.multi
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${bX(i).toFixed(1)} ${bY(v).toFixed(1)}`)
    .join(' ');
  const bHrvPath = bayesSeries.hrv
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${bX(i).toFixed(1)} ${bY(v).toFixed(1)}`)
    .join(' ');

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      {/* Subpage Header & Clean Tab Bar */}
      <div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-['JetBrains_Mono']">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-bold text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                LIVE IN V1: Android + Wear OS
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-[#ffb77f] font-bold text-[11px]">
                ROADMAP: iOS · 6 Wearables · Rust / Adaptive AI
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/40 text-fuchsia-300 font-bold text-[11px]">
                <span className="material-symbols-outlined text-[12px]">science</span>
                EXPERIMENTAL WORK IN PROGRESS: CYP1A2 · Plasma PK · 4-Gate R&amp;D
              </span>
            </div>
            <h1 className="font-['Space_Grotesk'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#e5e1e4] tracking-tight">
              3-Pillar Architecture &amp; Technical Explorer
            </h1>
          </div>

          {onCopyDeepLink && (
            <button
              type="button"
              onClick={() => onCopyDeepLink(activeSubTab)}
              title="Copy direct link to this technical section"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1c1b1d] border border-[#282a36] hover:border-[#ff5a1f] text-[#ffb59e] hover:text-[#ff8a00] text-xs font-['JetBrains_Mono'] shrink-0 cursor-pointer transition-colors self-start md:self-auto whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[15px]">link</span>
              <span>Copy Section Link</span>
            </button>
          )}
        </div>

        <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 max-w-4xl leading-relaxed mb-6">
          GoSwift / Hummingbird Fuel (<code className="font-['JetBrains_Mono'] text-xs text-[#ffb59e]">com.zoewave.probase.goswift</code>) ships today as an offline-first{' '}
          <strong className="text-[#e5e1e4]">Android &amp; Wear OS</strong> personal wellness estimator with a deterministic Kotlin decay engine, 30-day local Android Health Connect sync, and a privacy-walled AI advisory layer—with cross-platform iOS, multi-wearable integrations, and adaptive Bayesian modeling clearly labeled below as Roadmap previews.
        </p>

        {/* Module Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#121318] border border-[#282a36] overflow-x-auto scrollbar-none">
          {[
            { id: 'overview', label: '01. Foundations & V1 Status' },
            { id: 'algorithm', label: '02. PK/PD Simulator (Preview)' },
            { id: 'ingestion', label: '03. Wearable Matrix & AI' },
            { id: 'delivery', label: '04. V1 Stack, AI & Roadmap' },
            { id: 'regulatory', label: '05. Privacy & Compliance' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id as Exclude<CyberPhysicalSubTab, 'clinical'>)}
              className={`px-3.5 py-2 rounded-lg font-['JetBrains_Mono'] text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSubTab === tab.id
                  ? 'bg-[#ff5a1f] text-[#0e0e10] font-bold'
                  : 'text-[#8d90a5] hover:text-[#e5e1e4] hover:bg-[#1c1b1d]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ==================== TAB 1: SCIENTIFIC FOUNDATIONS & V1 STATUS ==================== */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* 4-Column Quantitative Engineering Guardrail Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-[#121318] border border-emerald-400/30">
              <div className="flex items-center justify-between gap-2">
                <span className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">V1 Mobile &amp; Watch</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[9px] font-bold text-emerald-300">
                  LIVE IN V1
                </span>
              </div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-xl font-bold text-emerald-300 mt-1.5">
                Android + Wear OS
              </div>
              <p className="font-['Manrope'] text-xs text-[#e4beb3]/75 mt-2 leading-relaxed">
                Offline-first Room + DataStore (minSdk 34), Kotlin decay engine, zero cloud account required.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-emerald-400/30">
              <div className="flex items-center justify-between gap-2">
                <span className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">V1 Biometric Context</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[9px] font-bold text-emerald-300">
                  LIVE IN V1
                </span>
              </div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-xl font-bold text-[#00f0ff] mt-1.5">
                Health Connect
              </div>
              <p className="font-['Manrope'] text-xs text-[#e4beb3]/75 mt-2 leading-relaxed">
                30-day foreground read window (Sleep, HRV, HR, Steps, Hydration, Nutrition) + local-only privacy.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-emerald-400/30">
              <div className="flex items-center justify-between gap-2">
                <span className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">V1 AI Advisory</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[9px] font-bold text-emerald-300">
                  LIVE IN V1
                </span>
              </div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-xl font-bold text-[#ffb77f] mt-1.5">
                Privacy-Walled AI
              </div>
              <p className="font-['Manrope'] text-xs text-[#e4beb3]/75 mt-2 leading-relaxed">
                CaffeineAdvisoryAiService isolated from raw Health Connect data with deterministic fallback.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-dashed border-[#383a4a]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">V2 / V3 Expansion</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-['JetBrains_Mono'] text-[9px] font-bold text-[#ffb77f]">
                  ROADMAP
                </span>
              </div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-xl font-bold text-[#e5e1e4] mt-1.5">
                iOS · Rust · 6 Apps
              </div>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-2 leading-relaxed">
                Planned Apple Watch/HealthKit, Oura/WHOOP/Garmin, Rust Bateman+UMP core, and Bayesian tuning.
              </p>
            </div>
          </div>

          {/* Evidence Calibration Inspector + Sub-10s Logging Human-Factors Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 p-6 rounded-xl bg-[#121318] border border-[#282a36] flex flex-col justify-between space-y-5">
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Four Evidence-Calibrated Engineering Pillars
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                  Inspect how Hummingbird Fuel aligns metered 10 mg microdosing, offline-first privacy, and fast capture with 2024–2026 published evidence.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {EVIDENCE_CALIBRATIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedCalibration(item.id)}
                    className={`px-3 py-2.5 rounded-lg border text-left text-xs font-['JetBrains_Mono'] transition-colors cursor-pointer ${
                      selectedCalibration === item.id
                        ? 'bg-[#ff5a1f] text-[#0e0e10] border-[#ff5a1f] font-bold'
                        : 'bg-[#1c1b1d] text-[#e4beb3]/80 border-[#282a36] hover:border-[#ff5a1f]/50'
                    }`}
                  >
                    {item.shortTitle}
                  </button>
                ))}
              </div>

              <div className="p-5 rounded-xl bg-[#1c1b1d] border border-[#282a36] space-y-3 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-['JetBrains_Mono'] text-[#ffb59e]">
                    {EVIDENCE_CALIBRATIONS[selectedCalibration].domain}
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 font-['JetBrains_Mono'] text-[10px] font-bold text-emerald-300">
                    {EVIDENCE_CALIBRATIONS[selectedCalibration].status}
                  </span>
                </div>
                <h3 className="font-['Space_Grotesk'] text-base sm:text-lg font-bold text-[#e5e1e4]">
                  {EVIDENCE_CALIBRATIONS[selectedCalibration].title}
                </h3>
                <p className="font-['Manrope'] text-xs sm:text-sm text-[#e4beb3]/80 leading-relaxed">
                  <strong className="text-[#e5e1e4]">Published Evidence: </strong>
                  {EVIDENCE_CALIBRATIONS[selectedCalibration].finding}
                </p>
                <div className="pt-3 border-t border-[#282a36]">
                  <p className="font-['Manrope'] text-xs sm:text-sm text-[#e4beb3]/90 leading-relaxed">
                    <strong className="text-[#00f0ff]">System Design Implementation: </strong>
                    {EVIDENCE_CALIBRATIONS[selectedCalibration].engineering}
                  </p>
                </div>
              </div>
            </div>

            {/* Human-Factors Logging Latency Bar Chart */}
            <div className="lg:col-span-5 p-6 rounded-xl bg-[#121318] border border-[#282a36] flex flex-col justify-between space-y-4">
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Logging Speed vs. 30-Day Consistency
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1 leading-relaxed">
                  Nutrola Jan 2026 observational cohort (n = 12,400): each +1 minute of manual entry correlated with an ~8 percentage-point drop in 30-day retention.
                </p>
              </div>

              <div className="w-full bg-[#0e0e10] rounded-xl border border-[#282a36] p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-['JetBrains_Mono'] text-[#8d90a5]">
                  <span>Input Modality</span>
                  <span>Relative Retention Multiplier</span>
                </div>
                <div className="space-y-3.5">
                  {RETENTION_BARS.map((bar) => (
                    <div key={bar.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-['JetBrains_Mono']">
                        <span className="text-[#e5e1e4]">{bar.label}</span>
                        <span className="tabular-nums font-bold" style={{ color: bar.color }}>
                          {bar.value.toFixed(1)}&times;
                        </span>
                      </div>
                      <div className="w-full h-3 rounded bg-[#1c1b1d] overflow-hidden">
                        <div
                          className="h-full rounded transition-all duration-300"
                          style={{ width: `${(bar.value / 3.2) * 100}%`, backgroundColor: bar.color }}
                        />
                      </div>
                      <div className="text-[11px] font-['Manrope'] text-[#8d90a5]">{bar.note}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#1c1b1d] border border-[#282a36] text-xs font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                <strong className="text-emerald-300">Live in V1:</strong> Fast 1-tap shot &amp; hydration logging on Android phone and Pixel Watch / Wear OS removes logging friction on day one, with NFC, Lock Screen, and barcode triggers on our Roadmap.
              </div>
            </div>
          </div>

          {/* 5 Personal Wellness Guardrails */}
          <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Five Personal Wellness Estimation Guardrails
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5]">
                  V1 enforces local daily ceilings and bedtime cutoffs in deterministic Kotlin; planned v2 Rust optimization adds Bateman + Borbély–UMP curves.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectTab('algorithm')}
                className="px-3.5 py-2 rounded-lg bg-[#1c1b1d] border border-[#ff5a1f]/40 hover:bg-[#ff5a1f] text-[#ffb59e] hover:text-[#0e0e10] font-['JetBrains_Mono'] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                Open Simulator Preview &rarr;
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#00f0ff] font-bold">01. Bedtime Cutoff (V1)</div>
                <p className="font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  Target &le;50 mg estimated caffeine remaining at bedtime (&le;35 mg for slower clearance presets), computed timezone- and DST-safely.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#ffb77f] font-bold">02. Evening Buffer (V1)</div>
                <p className="font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  Highlights servings within 3h of target bedtime (Burke et al., 2015: late ~200 mg shifted evening melatonin timing ~40 min).
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#ff5a1f] font-bold">03. Comfort Ceiling (V1)</div>
                <p className="font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  Visualizes when estimated caffeine remaining approaches 180 mg to help avoid jitters from oversized drinks.{' '}
                  <span className="text-fuchsia-300/90">
                    (~3.8 mg/L plasma estimate; 7–17 mg/L tremor/sympathetic band: experimental work in progress.)
                  </span>
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#ffb59e] font-bold">04. Daily Ceiling (V1)</div>
                <p className="font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  User-configurable rolling daily ceiling (default &le;400 mg/day) stored and evaluated strictly on-device.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-dashed border-[#383a4a] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#8d90a5] font-bold">05. Adaptive Spacing (Roadmap)</div>
                <p className="font-['Manrope'] text-[#8d90a5] leading-relaxed">
                  Planned v2/v3 microdose spacing and Contextual Bandit timing nudges grounded in Wyatt et al. (2004).
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: PK/PD BIO-SIMULATOR (ROADMAP ARCHITECTURE PREVIEW) ==================== */}
      {activeSubTab === 'algorithm' && (
        <div className="space-y-6">
          {/* Roadmap Architecture Preview Banner */}
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-[#ffb77f] uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[12px]">schedule</span>
                  ROADMAP ARCHITECTURE PREVIEW
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                  LIVE IN V1: Deterministic Kotlin Decay Engine
                </span>
              </div>
              <p className="font-['Manrope'] text-xs text-[#e4beb3]/90 leading-relaxed">
                <strong>V1 on Android &amp; Wear OS</strong> runs an offline-first deterministic <strong>Kotlin</strong> decay engine computing real-time estimated caffeine remaining and bedtime cutoff (timezone &amp; DST-safe). This interactive simulator previews our planned <strong>V2 Shared Rust Core</strong> adding multi-dose Bateman absorption and Borbély–UMP alertness curves.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Parameter Console */}
            <div className="lg:col-span-4 p-5 rounded-xl bg-[#121318] border border-[#282a36] space-y-5">
              <div>
                <label
                  htmlFor="sim-profile"
                  className="block font-['JetBrains_Mono'] text-xs font-bold text-[#ffb59e] mb-2"
                >
                  1. Estimated Clearance Pace Preset
                </label>
                <select
                  id="sim-profile"
                  value={simProfile}
                  onChange={(e) => setSimProfile(e.target.value as ClearancePaceKey)}
                  className="w-full rounded-lg border border-[#282a36] bg-[#1c1b1d] px-3 py-2.5 text-xs font-['JetBrains_Mono'] text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f] cursor-pointer"
                >
                  <optgroup label="Personal Wellness Clearance Presets (V1 / Roadmap)">
                    <option value="standard">Standard Clearance Pace (t½ = 5.0 h · Cap ≤400 mg)</option>
                    <option value="slower">Slower Clearance Pace (t½ = 7.5 h · Bed ≤35 mg)</option>
                    <option value="faster">Faster Clearance Pace (t½ = 3.0 h · Cap ≤400 mg)</option>
                    <option value="conservative">Conservative Ceiling (t½ = 7.5 h · Cap ≤200 mg)</option>
                  </optgroup>
                  <optgroup label="Experimental Work in Progress — CYP1A2 &amp; Clinical Modifiers">
                    <option value="slow_cyp">Slow CYP1A2 (AC/CC · t½ = 7.5 h · Experimental WIP)</option>
                    <option value="fast_cyp">Fast CYP1A2 (AA · t½ = 3.0 h · Experimental WIP)</option>
                    <option value="smoker">Tobacco Smoker (+56% CYP1A2 · t½ = 3.2 h · Experimental WIP)</option>
                    <option value="ocs">Estrogen Oral Contraceptives (t½ = 7.5 h · Experimental WIP)</option>
                    <option value="pregnant">Pregnancy / Lactation (t½ = 12.0 h · Cap ≤200 mg · Experimental WIP)</option>
                    <option value="fluvoxamine">Fluvoxamine / Hepatic Impairment (t½ = 36 h · HARD STOP · Experimental WIP)</option>
                  </optgroup>
                </select>
              </div>

              {/* Prior Night Sleep Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="sim-sleep" className="font-['JetBrains_Mono'] text-xs font-bold text-[#ffb59e]">
                    2. Prior Night Sleep Context (V2 Preview)
                  </label>
                  <span className="font-['JetBrains_Mono'] tabular-nums text-xs font-bold text-[#00f0ff]">
                    {simSleepHours.toFixed(1)} h · {sleepDebtTag}
                  </span>
                </div>
                <input
                  id="sim-sleep"
                  type="range"
                  min={4.5}
                  max={8.5}
                  step={0.5}
                  value={simSleepHours}
                  onChange={(e) => setSimSleepHours(parseFloat(e.target.value))}
                  className="w-full h-2 bg-[#1c1b1d] rounded-lg appearance-none cursor-pointer accent-[#ff5a1f]"
                />
                <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] text-[11px] font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  {simSleepHours < 6.5 ? (
                    <>
                      <strong className="text-[#ffb77f]">Timing Insight:</strong> After shorter sleep ({simSleepHours.toFixed(1)} h), front-loading morning servings (Antonio et al., 2024 JISSN) helps keep afternoon intake clear of your bedtime cutoff.
                    </>
                  ) : (
                    <>
                      <strong className="text-[#00f0ff]">Timing Insight:</strong> After a fuller night of rest ({simSleepHours.toFixed(1)} h), spacing smaller 10–35 mg servings preserves headroom for the mid-afternoon focus dip while clearing before bedtime.
                    </>
                  )}
                </div>
              </div>

              {/* Strategy Presets */}
              <div className="space-y-2">
                <span className="block font-['JetBrains_Mono'] text-xs font-bold text-[#ffb59e]">
                  3. Sample Intake Schedules
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    { key: 'classic', label: 'Classic Workday Coffee (200 mg @ 08:00 + 150 mg @ 15:00)' },
                    { key: 'microdose', label: 'Hummingbird Microdoses (5 × 35 mg, 07:30–12:30)' },
                    { key: 'gum', label: 'Caffeinated Gum Fast-Release (3 × 40 mg, kₐ = 3.21 /h)' },
                    { key: 'preworkout', label: 'Late Pre-Workout Example (100 mg @ 08:00 + 250 mg @ 17:00)' },
                  ].map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => applyPreset(p.key as 'classic' | 'microdose' | 'gum' | 'preworkout')}
                      className={`text-left px-3 py-2 rounded-lg border text-xs font-['Manrope'] transition-colors cursor-pointer ${
                        activePreset === p.key
                          ? 'bg-[#ff5a1f]/15 border-[#ff5a1f] text-[#e5e1e4] font-semibold'
                          : 'bg-[#1c1b1d] border-[#282a36] text-[#8d90a5] hover:text-[#e5e1e4] hover:border-[#8d90a5]/50'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Dose Schedule Builder */}
              <div className="pt-3 border-t border-[#282a36] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-['JetBrains_Mono'] text-xs font-bold text-[#ffb59e]">
                    4. Custom Intake Log (23:00 Target Bed)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePreset('custom');
                      setDoses([]);
                    }}
                    className="text-[11px] font-['JetBrains_Mono'] text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>

                <div className="grid grid-cols-12 gap-1.5">
                  <select
                    aria-label="Dose Time"
                    value={newDoseTime}
                    onChange={(e) => setNewDoseTime(parseFloat(e.target.value))}
                    className="col-span-4 rounded-lg border border-[#282a36] bg-[#1c1b1d] px-2 py-1.5 text-xs font-['JetBrains_Mono'] text-[#e5e1e4]"
                  >
                    {[7.0, 7.5, 8.0, 9.0, 10.0, 11.0, 12.0, 13.0, 14.0, 15.0, 17.0, 20.5].map((t) => (
                      <option key={t} value={t}>
                        {formatHour(t)}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Dose Amount"
                    value={newDoseMg}
                    onChange={(e) => setNewDoseMg(parseInt(e.target.value, 10))}
                    className="col-span-3 rounded-lg border border-[#282a36] bg-[#1c1b1d] px-2 py-1.5 text-xs font-['JetBrains_Mono'] text-[#e5e1e4]"
                  >
                    {[10, 20, 35, 40, 80, 100, 150, 200].map((mg) => (
                      <option key={mg} value={mg}>
                        {mg} mg
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Delivery Format"
                    value={newDoseFormat}
                    onChange={(e) => setNewDoseFormat(e.target.value as DoseFormat)}
                    className="col-span-3 rounded-lg border border-[#282a36] bg-[#1c1b1d] px-2 py-1.5 text-xs font-['Manrope'] text-[#e5e1e4]"
                  >
                    <option value="spray">Spray/Oral</option>
                    <option value="gum">Gum</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddDose}
                    className="col-span-2 rounded-lg bg-[#ff5a1f] hover:bg-[#ff8a00] text-[#0e0e10] font-['JetBrains_Mono'] text-xs font-bold cursor-pointer transition-colors"
                  >
                    +Add
                  </button>
                </div>

                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {doses.length === 0 ? (
                    <div className="text-xs font-['Manrope'] text-[#8d90a5] py-2">
                      No servings scheduled. Add an entry above or choose a preset.
                    </div>
                  ) : (
                    doses.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#1c1b1d] border border-[#282a36] text-xs"
                      >
                        <div className="flex items-center gap-2 font-['JetBrains_Mono'] tabular-nums">
                          <span className="text-[#e5e1e4] font-semibold">{formatHour(d.time)}</span>
                          <span className="text-[#ff5a1f] font-bold">{d.mg} mg</span>
                          <span className="text-[11px] text-[#8d90a5]">
                            {d.format === 'gum' ? 'Gum kₐ=3.21' : 'Oral/Spray kₐ=2.06'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveDose(d.id)}
                          aria-label={`Remove ${d.mg} mg serving at ${formatHour(d.time)}`}
                          className="text-rose-400 hover:text-rose-300 font-bold px-1.5 cursor-pointer"
                        >
                          &times;
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right Trajectory Viewport & KPIs */}
            <div className="lg:col-span-8 space-y-4">
              {/* Dynamic Wellness Guardrail & Experimental R&D Banners */}
              {simResult.profile.hardStop && (
                <div className="p-4 rounded-xl bg-fuchsia-950/40 border border-dashed border-fuchsia-400/60 text-fuchsia-100 text-xs sm:text-sm font-['Manrope'] space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/50 font-['JetBrains_Mono'] text-[10px] font-bold text-fuchsia-300 uppercase">
                      <span className="material-symbols-outlined text-[12px]">science</span>
                      EXPERIMENTAL WORK IN PROGRESS
                    </span>
                    <strong className="font-['JetBrains_Mono'] text-rose-300">
                      HARD PHARMACOLOGICAL SAFETY STOP (R&amp;D PROTOTYPE)
                    </strong>
                  </div>
                  <p>
                    Strong CYP1A2 inhibition (e.g., fluvoxamine, fluoroquinolones) or chronic hepatic impairment can prolong caffeine half-life 5&times;–10&times; (31–160+ h). This experimental safety gate prototype suspends automated dosing guidance and is not shipped in V1.
                  </p>
                </div>
              )}
              {simResult.profile.experimental && !simResult.profile.hardStop && (
                <div className="p-3.5 rounded-xl bg-fuchsia-950/20 border border-dashed border-fuchsia-400/40 text-fuchsia-200/90 text-xs font-['Manrope'] flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-fuchsia-300 uppercase">
                    <span className="material-symbols-outlined text-[12px]">science</span>
                    EXPERIMENTAL WORK IN PROGRESS
                  </span>
                  <span>
                    You are previewing an experimental CYP1A2 / physiological prior R&amp;D preset ({simResult.profile.label}). Not active in the shipping V1 consumer wellness app.
                  </span>
                </div>
              )}
              {simResult.totalMg > simResult.profile.dailyCap && (
                <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/60 text-rose-200 text-xs sm:text-sm font-['Manrope']">
                  <strong className="font-['JetBrains_Mono'] text-rose-300">
                    CONFIGURABLE DAILY CEILING EXCEEDED ({simResult.totalMg} mg &gt; {simResult.profile.dailyCap} mg):{' '}
                  </strong>
                  Scheduled total exceeds your selected {simResult.profile.dailyCap} mg/24h wellness ceiling. Reduce serving size or spacing.
                </div>
              )}
              {simResult.totalMg <= simResult.profile.dailyCap && simResult.lateBolus && (
                <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/50 text-amber-200 text-xs sm:text-sm font-['Manrope']">
                  <strong className="font-['JetBrains_Mono'] text-[#ffb77f]">
                    EVENING CUTOFF REMINDER:{' '}
                  </strong>
                  Large servings (&ge;150 mg) within 6h of bedtime or intake within 3h of bedtime can elevate estimated caffeine remaining overnight and shift evening wind-down (Burke et al., 2015).
                </div>
              )}

              {/* 4-Column Tabular KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-xl bg-[#121318] border border-[#282a36]">
                  <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Est. Remaining @ 23:00</div>
                  <div
                    className={`font-['JetBrains_Mono'] tabular-nums text-xl font-bold mt-1 ${
                      simResult.bedMg <= simResult.profile.bedCap
                        ? 'text-[#00f0ff]'
                        : simResult.bedMg <= simResult.profile.bedCap + 22
                        ? 'text-[#ffb77f]'
                        : 'text-rose-400'
                    }`}
                  >
                    {simResult.bedMg.toFixed(1)} mg
                  </div>
                  <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] mt-0.5">
                    {simResult.bedMg <= simResult.profile.bedCap
                      ? `Within Target (≤${simResult.profile.bedCap} mg)`
                      : simResult.bedMg <= simResult.profile.bedCap + 22
                      ? `Near Target (≤${simResult.profile.bedCap} mg)`
                      : `Above Target (>${simResult.profile.bedCap} mg)`}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#121318] border border-[#282a36]">
                  <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Steady Zone (08–18h)</div>
                  <div className="font-['JetBrains_Mono'] tabular-nums text-xl font-bold text-[#e5e1e4] mt-1">
                    {simResult.optimalPct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] font-['Manrope'] text-[#8d90a5] mt-0.5">V2 UMP Preview &le;180 mg</div>
                </div>

                <div className="p-4 rounded-xl bg-[#121318] border border-[#282a36]">
                  <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Above 180 mg Ceiling</div>
                  <div
                    className={`font-['JetBrains_Mono'] tabular-nums text-xl font-bold mt-1 ${
                      simResult.jitterPct > 0 ? 'text-rose-400' : 'text-[#e5e1e4]'
                    }`}
                  >
                    {simResult.jitterPct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] font-['JetBrains_Mono'] tabular-nums text-[#8d90a5] mt-0.5">
                    Peak: {Math.round(simResult.peakMg)} mg{' '}
                    <span className="text-fuchsia-300/90">
                      (~{simResult.peakCp.toFixed(2)} mg/L · Exp. WIP)
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#121318] border border-[#282a36]">
                  <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Rolling 24h Intake</div>
                  <div
                    className={`font-['JetBrains_Mono'] tabular-nums text-xl font-bold mt-1 ${
                      simResult.totalMg > simResult.profile.dailyCap ? 'text-rose-400' : 'text-[#e5e1e4]'
                    }`}
                  >
                    {simResult.totalMg} mg
                  </div>
                  <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] mt-0.5">
                    Ceiling: {simResult.profile.dailyCap} mg/24h
                  </div>
                </div>
              </div>

              {/* Dual-Axis Interactive SVG Trajectory Viewport */}
              <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#e5e1e4]">
                      20-Hour Estimated Clearance Curve &amp; Focus Preview
                    </h3>
                    <p className="font-['Manrope'] text-xs text-[#8d90a5]">
                      Hover across the timeline to inspect estimated caffeine remaining A(t) and V2 Borbély–UMP alertness curve preview.
                    </p>
                  </div>
                  {hoverPkIdx !== null && simResult.points[hoverPkIdx] && (
                    <div className="px-3 py-1.5 rounded-lg bg-[#1c1b1d] border border-[#ff5a1f]/40 font-['JetBrains_Mono'] tabular-nums text-[11px] text-[#e5e1e4] whitespace-nowrap">
                      {simResult.points[hoverPkIdx].label} ·{' '}
                      <span className="text-[#ff5a1f] font-bold">
                        {simResult.points[hoverPkIdx].mg.toFixed(1)} mg est.
                      </span>{' '}
                      <span className="text-fuchsia-300/90">
                        ({simResult.points[hoverPkIdx].cp.toFixed(2)} mg/L · Exp. WIP)
                      </span>{' '}
                      ·{' '}
                      <span className="text-[#00f0ff] font-bold">
                        {simResult.points[hoverPkIdx].alertness.toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>

                <div className="w-full bg-[#0e0e10] rounded-xl border border-[#282a36] p-3">
                  <svg
                    viewBox={`0 0 ${pkW} ${pkH}`}
                    className="w-full h-auto cursor-crosshair select-none"
                    onMouseLeave={() => setHoverPkIdx(null)}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const relX = ((e.clientX - rect.left) / rect.width) * pkW;
                      const ratio = Math.max(0, Math.min(1, (relX - pkPad.left) / pkPlotW));
                      setHoverPkIdx(Math.round(ratio * (simResult.points.length - 1)));
                    }}
                  >
                    <defs>
                      <linearGradient id="pkAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ff5a1f" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#ff5a1f" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                      const y = pkPad.top + pkPlotH * (1 - frac);
                      const mgVal = Math.round(pkMaxMg * frac);
                      const alertVal = Math.round(20 + 80 * frac);
                      return (
                        <g key={frac}>
                          <line
                            x1={pkPad.left}
                            y1={y}
                            x2={pkW - pkPad.right}
                            y2={y}
                            stroke="#282a36"
                            strokeWidth="1"
                            strokeDasharray="2 3"
                          />
                          <text
                            x={pkPad.left - 8}
                            y={y + 3.5}
                            textAnchor="end"
                            fill="#8d90a5"
                            fontSize="9.5"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {mgVal}
                          </text>
                          <text
                            x={pkW - pkPad.right + 8}
                            y={y + 3.5}
                            textAnchor="start"
                            fill="#00f0ff"
                            fontSize="9.5"
                            fontFamily="JetBrains Mono, monospace"
                            opacity="0.85"
                          >
                            {alertVal}%
                          </text>
                        </g>
                      );
                    })}

                    {/* 180 mg Comfort Ceiling */}
                    <line
                      x1={pkPad.left}
                      y1={pkYMg(180)}
                      x2={pkW - pkPad.right}
                      y2={pkYMg(180)}
                      stroke="#fb7185"
                      strokeWidth="1.25"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={pkPad.left + 6}
                      y={pkYMg(180) - 4}
                      fill="#fb7185"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      180 mg Comfort Ceiling
                    </text>

                    {/* Personal Bedtime Target */}
                    <line
                      x1={pkPad.left}
                      y1={pkYMg(simResult.profile.bedCap)}
                      x2={pkW - pkPad.right}
                      y2={pkYMg(simResult.profile.bedCap)}
                      stroke="#ffb77f"
                      strokeWidth="1.25"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={pkW - pkPad.right - 6}
                      y={pkYMg(simResult.profile.bedCap) - 4}
                      textAnchor="end"
                      fill="#ffb77f"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      Bedtime Target ({simResult.profile.bedCap} mg)
                    </text>

                    {/* 23:00 Bedtime Vertical Marker */}
                    {bedtimeIdx >= 0 && (
                      <g>
                        <line
                          x1={pkX(bedtimeIdx)}
                          y1={pkPad.top}
                          x2={pkX(bedtimeIdx)}
                          y2={pkPad.top + pkPlotH}
                          stroke="#8d90a5"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                        <text
                          x={pkX(bedtimeIdx)}
                          y={pkPad.top - 5}
                          textAnchor="middle"
                          fill="#e4beb3"
                          fontSize="9"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          23:00 Bed
                        </text>
                      </g>
                    )}

                    {/* Area + Curve for Estimated Caffeine Remaining (mg) */}
                    <path d={pkMgArea} fill="url(#pkAreaGrad)" />
                    <path d={pkMgPath} fill="none" stroke="#ff5a1f" strokeWidth="2.5" />

                    {/* Curve for V2 Alertness Preview (%) */}
                    <path d={pkAlertPath} fill="none" stroke="#00f0ff" strokeWidth="2" strokeDasharray="5 4" />

                    {/* Hover Crosshair */}
                    {hoverPkIdx !== null && simResult.points[hoverPkIdx] && (
                      <g>
                        <line
                          x1={pkX(hoverPkIdx)}
                          y1={pkPad.top}
                          x2={pkX(hoverPkIdx)}
                          y2={pkPad.top + pkPlotH}
                          stroke="#e5e1e4"
                          strokeWidth="1"
                          opacity="0.45"
                        />
                        <circle
                          cx={pkX(hoverPkIdx)}
                          cy={pkYMg(simResult.points[hoverPkIdx].mg)}
                          r="4"
                          fill="#ff5a1f"
                          stroke="#0e0e10"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={pkX(hoverPkIdx)}
                          cy={pkYAlert(simResult.points[hoverPkIdx].alertness)}
                          r="4"
                          fill="#00f0ff"
                          stroke="#0e0e10"
                          strokeWidth="1.5"
                        />
                      </g>
                    )}

                    {/* X-Axis Hour Ticks */}
                    {[0, 8, 16, 24, 32, 40, 48, 56, 64, 72, 80].map((idx) => {
                      const pt = simResult.points[idx];
                      if (!pt) return null;
                      return (
                        <text
                          key={idx}
                          x={pkX(idx)}
                          y={pkH - 8}
                          textAnchor="middle"
                          fill="#8d90a5"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {pt.label}
                        </text>
                      );
                    })}
                  </svg>

                  {/* Legend */}
                  <div className="flex flex-wrap items-center justify-center gap-5 pt-2 border-t border-[#282a36]/60 text-[11px] font-['JetBrains_Mono'] text-[#8d90a5]">
                    <span className="flex items-center gap-2 text-[#ff5a1f]">
                      <span className="w-3.5 h-0.5 bg-[#ff5a1f] inline-block" />
                      Estimated Caffeine Remaining [mg]
                    </span>
                    <span className="flex items-center gap-2 text-[#00f0ff]">
                      <span className="w-3.5 h-0.5 border-t-2 border-dashed border-[#00f0ff] inline-block" />
                      Borbély–UMP Focus Preview [%] (Roadmap)
                    </span>
                    <span className="flex items-center gap-2 text-rose-400">
                      <span className="w-3.5 h-0.5 border-t border-dashed border-rose-400 inline-block" />
                      Comfort Ceiling (180 mg)
                    </span>
                    <span className="flex items-center gap-2 text-[#ffb77f]">
                      <span className="w-3.5 h-0.5 border-t border-dashed border-[#ffb77f] inline-block" />
                      Bedtime Target ({simResult.profile.bedCap} mg)
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#1c1b1d] border border-[#282a36] text-xs font-['Manrope'] text-[#e4beb3]/85 leading-relaxed">
                  <strong className="text-[#e5e1e4]">
                    Selected Preset ({simResult.profile.label}, t½ = {simResult.profile.thalf.toFixed(1)} h):{' '}
                  </strong>
                  {simResult.profile.note} At 23:00 target bedtime, estimated caffeine remaining is{' '}
                  <strong className="font-['JetBrains_Mono'] text-[#ffb77f]">{simResult.bedMg.toFixed(1)} mg</strong>{' '}
                  <span className="font-['JetBrains_Mono'] text-fuchsia-300/90">
                    (est. Cp ≈ {simResult.bedCp.toFixed(2)} mg/L @ Vd 46.9 L · Experimental Work in Progress)
                  </span>
                  . All values are personal wellness estimates and not medical advice.
                </div>
              </div>
            </div>
          </div>

          {/* Mathematical Formulation Cards (V1 vs Roadmap) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-[#121318] border border-emerald-400/30 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">
                  01. V1 Kotlin Decay Engine
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[9px] font-bold text-emerald-300">
                  LIVE IN V1
                </span>
              </div>
              <div className="font-['JetBrains_Mono'] text-[11px] text-emerald-300 bg-[#0e0e10] p-2.5 rounded border border-[#282a36]">
                A(t) = Σ Dⱼ · 0.5^((t − tⱼ) / t½)
              </div>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
                Runs offline-first on Android &amp; Wear OS in deterministic Kotlin with timezone and DST-safe cutoff calculation and configurable daily ceilings.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-dashed border-[#383a4a] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">
                  02. Bateman Absorption (V2 Rust)
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-['JetBrains_Mono'] text-[9px] font-bold text-[#ffb77f]">
                  ROADMAP
                </span>
              </div>
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#ff5a1f] bg-[#0e0e10] p-2.5 rounded border border-[#282a36]">
                A(t) = Σ FⱼDⱼ · [kₐ/(kₐ − kₑ)] · (e^(−kₑΔt) − e^(−kₐΔt))
              </div>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
                Planned V2 shared Rust core differentiating oral/spray absorption (kₐ = 2.06 /h) and buccal chewing gum (kₐ = 3.21 /h).
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-dashed border-[#383a4a] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">
                  03. Borbély–UMP Alertness (V2 Rust)
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-['JetBrains_Mono'] text-[9px] font-bold text-[#ffb77f]">
                  ROADMAP
                </span>
              </div>
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#00f0ff] bg-[#0e0e10] p-2.5 rounded border border-[#282a36]">
                P(t) = [S(t) + κ·C(t)] · g_PD(t)
              </div>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
                Planned V2 extension pairing multi-day sleep history with circadian rhythm and Wyatt et al. (2004) microdose spacing.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: WEARABLE MATRIX (V1 LIVE & ROADMAP) & ADAPTIVE AI ==================== */}
      {activeSubTab === 'ingestion' && (
        <div className="space-y-6">
          {/* Wearable Platform Matrix — Prominent LIVE IN V1 vs ROADMAP separation */}
          <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-emerald-300 uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    LIVE IN V1: Android Health Connect + Wear OS
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-['JetBrains_Mono'] text-[10px] font-bold text-[#ffb77f] uppercase">
                    ROADMAP: Expanding to 6 Wearable Platforms
                  </span>
                </div>
                <h2 className="font-['Space_Grotesk'] text-lg sm:text-xl font-bold text-[#e5e1e4]">
                  Wearable Integration Matrix (V1 Live &amp; Roadmap)
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                  V1 ships direct local-only Android Health Connect (30-day foreground read window) and Wear OS logging. Cross-platform HealthKit, Oura v2, WHOOP v2, and Garmin integrations are on our Roadmap.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {WEARABLES_MATRIX.map((w) => {
                const isLive = w.status === 'LIVE IN V1';
                return (
                  <div
                    key={w.name}
                    className={`p-4 rounded-xl flex flex-col justify-between space-y-3 border ${
                      isLive
                        ? 'bg-[#12171b] border-emerald-400/40'
                        : 'bg-[#16171d]/75 border-dashed border-[#383a4a]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">{w.name}</div>
                        <span
                          className={`px-2 py-0.5 rounded-full border font-['JetBrains_Mono'] text-[9px] font-bold uppercase shrink-0 ${
                            isLive
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              : 'bg-amber-500/10 border-amber-400/30 text-[#ffb77f]'
                          }`}
                        >
                          {w.status}
                        </span>
                      </div>
                      <div
                        className={`font-['JetBrains_Mono'] text-[11px] ${
                          isLive ? 'text-[#00f0ff]' : 'text-[#8d90a5]'
                        }`}
                      >
                        {w.path}
                      </div>
                      <p className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed">
                        <strong className="text-[#e5e1e4]">Metrics:</strong> {w.metrics}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0e0e10] border border-[#282a36] text-[11px] font-['Manrope'] text-[#8d90a5] leading-relaxed">
                      <strong className={isLive ? 'text-emerald-300' : 'text-[#ffb77f]'}>
                        {isLive ? 'V1 Implementation:' : 'Roadmap Architecture:'}
                      </strong>{' '}
                      {w.notes}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Configurable Clearance Profiles Table (Live V1 vs Roadmap) */}
          <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
            <div>
              <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                Estimated Clearance Pace &amp; Guardrail Presets
              </h2>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                V1 lets users select a personal clearance pace preset and configurable daily/bedtime ceiling locally on-device. Adaptive 14–28 night personalized estimated clearance rate learning is planned for V3.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#282a36] font-['JetBrains_Mono'] text-[#8d90a5] bg-[#0e0e10]">
                    <th className="py-3 px-3 font-semibold">Profile</th>
                    <th className="py-3 px-3 font-semibold">Status</th>
                    <th className="py-3 px-3 font-semibold">Estimated Clearance Pace</th>
                    <th className="py-3 px-3 font-semibold">Bedtime Target</th>
                    <th className="py-3 px-3 font-semibold">Guardrail Behavior</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#282a36]/70 font-['Manrope']">
                  {CLEARANCE_PACE_TABLE.map((row) => (
                    <tr key={row.profile} className="hover:bg-[#1c1b1d]/60 transition-colors">
                      <td className="py-3 px-3 font-semibold text-[#e5e1e4] whitespace-nowrap">{row.profile}</td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full border font-['JetBrains_Mono'] text-[10px] font-bold ${
                            row.status === 'LIVE IN V1'
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              : 'bg-amber-500/10 border-amber-400/30 text-[#ffb77f]'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-['JetBrains_Mono'] text-[11px] text-[#e4beb3]">{row.halfLife}</td>
                      <td className="py-3 px-3 text-[#00f0ff] font-medium">{row.bedTarget}</td>
                      <td className="py-3 px-3 text-[#8d90a5]">{row.ceiling}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Experimental Work in Progress: CYP1A2 Physiological & Pharmacological Modifiers (Informed Bayesian Priors) */}
          <div className="p-6 rounded-xl bg-fuchsia-950/15 border border-dashed border-fuchsia-400/35 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-fuchsia-300 uppercase mb-1.5">
                  <span className="material-symbols-outlined text-[12px]">science</span>
                  EXPERIMENTAL WORK IN PROGRESS · R&amp;D LAB PROTOTYPE
                </span>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  CYP1A2 Physiological &amp; Pharmacological Modifiers (Informed Bayesian Priors)
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                  Research reference table mapping hepatic CYP1A2 phenotypes, receptor genetics, and drug/hepatic modifiers explored in our experimental R&amp;D modeling (not active in V1 consumer wellness app).
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-fuchsia-400/25 font-['JetBrains_Mono'] text-fuchsia-300/90 bg-[#0e0e10]">
                    <th className="py-3 px-3 font-semibold">Biological / Pharmacological Factor</th>
                    <th className="py-3 px-3 font-semibold">Reported PK Impact</th>
                    <th className="py-3 px-3 font-semibold">Mechanism</th>
                    <th className="py-3 px-3 font-semibold">Experimental R&amp;D Prior / Gate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#282a36]/70 font-['Manrope']">
                  {CYP1A2_MODIFIERS_EXPERIMENTAL.map((row) => (
                    <tr key={row.factor} className="hover:bg-fuchsia-950/20 transition-colors">
                      <td className="py-3 px-3 font-semibold text-[#e5e1e4]">{row.factor}</td>
                      <td className="py-3 px-3 font-['JetBrains_Mono'] text-[11px] text-fuchsia-300">{row.impact}</td>
                      <td className="py-3 px-3 text-[#8d90a5]">{row.mechanism}</td>
                      <td className="py-3 px-3 text-[#e4beb3]/85">{row.researchControl}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Roadmap Preview: Adaptive Bayesian Filter & Sleep-Perception Gap Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* 28-Day Adaptive Bayesian Preview Chart */}
            <div className="lg:col-span-7 p-6 rounded-xl bg-[#121318] border border-dashed border-[#383a4a] flex flex-col justify-between space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-['JetBrains_Mono'] text-[10px] font-bold text-[#ffb77f] uppercase mb-2">
                    <span className="material-symbols-outlined text-[12px]">schedule</span>
                    ROADMAP ARCHITECTURE PREVIEW (V3)
                  </span>
                  <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                    Adaptive Bayesian (Student-t) Clearance Personalization
                  </h2>
                  <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                    Planned V3 filter learning an individual’s personalized estimated clearance rate over 14–28 nights using heavy-tailed Student-t (&nu; = 3) updates that resist outlier nights.
                  </p>
                </div>

                <div className="inline-flex rounded-lg bg-[#1c1b1d] p-1 border border-[#282a36] shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setBayesTarget('slow')}
                    className={`px-3 py-1.5 rounded-md font-['JetBrains_Mono'] text-xs cursor-pointer transition-colors whitespace-nowrap ${
                      bayesTarget === 'slow' ? 'bg-[#ff5a1f] text-[#0e0e10] font-bold' : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                    }`}
                  >
                    Slower (7.2 h)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBayesTarget('fast')}
                    className={`px-3 py-1.5 rounded-md font-['JetBrains_Mono'] text-xs cursor-pointer transition-colors whitespace-nowrap ${
                      bayesTarget === 'fast' ? 'bg-[#00f0ff] text-[#0e0e10] font-bold' : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                    }`}
                  >
                    Faster (3.2 h)
                  </button>
                </div>
              </div>

              <div className="w-full bg-[#0e0e10] rounded-xl border border-[#282a36] p-3">
                <div className="flex items-center justify-between mb-1 px-1 text-[11px] font-['JetBrains_Mono']">
                  <span className="text-[#8d90a5]">Personalized Estimated Clearance Rate (Hours)</span>
                  {hoverBayesDay !== null && (
                    <span className="tabular-nums text-[#e5e1e4]">
                      Day {hoverBayesDay}:{' '}
                      <span className="text-[#00f0ff] font-bold">
                        {bayesSeries.multi[hoverBayesDay].toFixed(2)} h
                      </span>{' '}
                      (Multi-Signal) ·{' '}
                      <span className="text-[#ffb77f]">
                        {bayesSeries.hrv[hoverBayesDay].toFixed(2)} h
                      </span>{' '}
                      (HRV-Only)
                    </span>
                  )}
                </div>

                <svg
                  viewBox={`0 0 ${bW} ${bH}`}
                  className="w-full h-auto cursor-crosshair select-none"
                  onMouseLeave={() => setHoverBayesDay(null)}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const relX = ((e.clientX - rect.left) / rect.width) * bW;
                    const ratio = Math.max(0, Math.min(1, (relX - bPad.left) / bPlotW));
                    setHoverBayesDay(Math.round(ratio * 28));
                  }}
                >
                  {[3, 4, 5, 6, 7, 8].map((val) => {
                    const y = bY(val);
                    return (
                      <g key={val}>
                        <line
                          x1={bPad.left}
                          y1={y}
                          x2={bW - bPad.right}
                          y2={y}
                          stroke="#282a36"
                          strokeWidth="1"
                          strokeDasharray="2 3"
                        />
                        <text
                          x={bPad.left - 8}
                          y={y + 3.5}
                          textAnchor="end"
                          fill="#8d90a5"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {val.toFixed(1)}h
                        </text>
                      </g>
                    );
                  })}

                  <line
                    x1={bPad.left}
                    y1={bY(5.0)}
                    x2={bW - bPad.right}
                    y2={bY(5.0)}
                    stroke="#8d90a5"
                    strokeWidth="1.25"
                    strokeDasharray="3 4"
                  />

                  <line
                    x1={bPad.left}
                    y1={bY(bayesSeries.trueVal)}
                    x2={bW - bPad.right}
                    y2={bY(bayesSeries.trueVal)}
                    stroke="#ff5a1f"
                    strokeWidth="1"
                    strokeDasharray="2 3"
                    opacity="0.7"
                  />

                  <path d={bHrvPath} fill="none" stroke="#ffb77f" strokeWidth="2" strokeDasharray="5 4" />
                  <path d={bMultiPath} fill="none" stroke="#00f0ff" strokeWidth="2.5" />

                  <circle cx={bX(14)} cy={bY(bayesSeries.multi[14])} r="4" fill="#00f0ff" stroke="#0e0e10" strokeWidth="1.5" />

                  {hoverBayesDay !== null && (
                    <g>
                      <line
                        x1={bX(hoverBayesDay)}
                        y1={bPad.top}
                        x2={bX(hoverBayesDay)}
                        y2={bPad.top + bPlotH}
                        stroke="#e5e1e4"
                        strokeWidth="1"
                        opacity="0.4"
                      />
                      <circle
                        cx={bX(hoverBayesDay)}
                        cy={bY(bayesSeries.multi[hoverBayesDay])}
                        r="4"
                        fill="#00f0ff"
                        stroke="#0e0e10"
                        strokeWidth="1.5"
                      />
                      <circle
                        cx={bX(hoverBayesDay)}
                        cy={bY(bayesSeries.hrv[hoverBayesDay])}
                        r="3.5"
                        fill="#ffb77f"
                        stroke="#0e0e10"
                        strokeWidth="1.5"
                      />
                    </g>
                  )}

                  {[0, 3, 7, 14, 21, 28].map((day) => (
                    <text
                      key={day}
                      x={bX(day)}
                      y={bH - 8}
                      textAnchor="middle"
                      fill="#8d90a5"
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      Day {day}
                    </text>
                  ))}
                </svg>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-[#282a36]/60 text-[11px] font-['JetBrains_Mono'] text-[#8d90a5]">
                  <span className="flex items-center gap-1.5 text-[#00f0ff]">
                    <span className="w-3 h-0.5 bg-[#00f0ff] inline-block" />
                    Multi-Signal Student-t (Roadmap)
                  </span>
                  <span className="flex items-center gap-1.5 text-[#ffb77f]">
                    <span className="w-3 h-0.5 border-t-2 border-dashed border-[#ffb77f] inline-block" />
                    HRV-Only Update
                  </span>
                  <span className="flex items-center gap-1.5 text-[#8d90a5]">
                    <span className="w-3 h-0.5 border-t border-dashed border-[#8d90a5] inline-block" />
                    Default 5.0 h Starting Estimate
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#1c1b1d] border border-[#282a36] text-xs font-['Manrope'] text-[#e4beb3]/85 leading-relaxed">
                {bayesSeries.takeaway}
              </div>
            </div>

            {/* Gardiner 2025 Sleep-Perception Gap Analysis (Roadmap Preview) */}
            <div className="lg:col-span-5 p-6 rounded-xl bg-[#121318] border border-dashed border-[#383a4a] flex flex-col justify-between space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-['JetBrains_Mono'] text-[10px] font-bold text-[#ffb77f] uppercase mb-2">
                  <span className="material-symbols-outlined text-[12px]">schedule</span>
                  ROADMAP: 21-DAY TREND &amp; GAP ANALYSIS
                </span>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Sleep-Perception Gap Context (Gardiner et al., 2025)
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1 leading-relaxed">
                  Published double-blind <em>SLEEP</em> research (n = 23) showed late 400 mg caffeine reduced objective sleep depth at 12h &amp; 8h pre-bed even when participants subjectively felt unaffected. Our roadmap pairs 21-day within-device RMSSD/SDNN trend scoring with intake logs to surface these patterns.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#0e0e10] border border-[#282a36] space-y-4">
                {PSG_BLINDSPOT.map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] font-semibold">{row.label}</div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-['JetBrains_Mono']">
                        <span className="w-24 text-[#8d90a5] shrink-0">Objective PSG</span>
                        <div className="flex-1 h-2.5 bg-[#1c1b1d] rounded overflow-hidden">
                          <div
                            className="h-full bg-[#ff5a1f] rounded"
                            style={{ width: `${(Math.abs(row.objective) / 38) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-right tabular-nums text-[#ff5a1f] font-bold">
                          {row.objective.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-['JetBrains_Mono']">
                        <span className="w-24 text-[#8d90a5] shrink-0">Perceived</span>
                        <div className="flex-1 h-2.5 bg-[#1c1b1d] rounded overflow-hidden">
                          <div
                            className="h-full bg-[#00f0ff] rounded"
                            style={{ width: `${(Math.abs(row.subjective) / 38) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-right tabular-nums text-[#00f0ff] font-bold">
                          {row.subjective.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] text-[11px] font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                <strong className="text-[#00f0ff]">HRV Metric Isolation Rule (Roadmap):</strong> Never mix SDNN and RMSSD across different wearable brands—all future 21-day trend scoring normalizes strictly within-device and within-metric.
              </div>

              {/* Restored Experimental WIP: Gardiner 2023 Meta-Analysis & Wearable PSG Accuracy Ceilings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-fuchsia-950/15 border border-dashed border-fuchsia-400/35 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-['JetBrains_Mono'] text-[10px] font-bold text-fuchsia-300">
                      Gardiner 2023 Meta-Analysis
                    </span>
                    <span className="font-['JetBrains_Mono'] text-[9px] text-fuchsia-300/80 uppercase">Exp. WIP</span>
                  </div>
                  <p className="font-['Manrope'] text-[11px] text-[#e4beb3]/80 leading-relaxed">
                    Pooled PSG impact: <strong className="text-[#e5e1e4]">−45.3 min TST</strong>, −7.0% efficiency, −11.4 min deep sleep, SOL +9.1 min, WASO +11.8 min.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-fuchsia-950/15 border border-dashed border-fuchsia-400/35 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-['JetBrains_Mono'] text-[10px] font-bold text-fuchsia-300">
                      Wearable PSG Accuracy Ceilings
                    </span>
                    <span className="font-['JetBrains_Mono'] text-[9px] text-fuchsia-300/80 uppercase">Exp. WIP</span>
                  </div>
                  <p className="font-['Manrope'] text-[11px] text-[#e4beb3]/80 leading-relaxed">
                    Schyvens 2025 / Robbins 2024: <strong className="text-[#e5e1e4]">91.7–96.3%</strong> sleep sensitivity, 29–52% wake specificity (κ = 0.65 Oura, 0.60 Apple Watch, 0.30–0.42 clinic).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: V1 STACK, PRIVACY-WALLED AI & ROADMAP ==================== */}
      {activeSubTab === 'delivery' && (
        <div className="space-y-6">
          {/* V1 Live + Roadmap Preview Banner */}
          <div className="p-4 rounded-xl bg-[#121619] border border-emerald-400/35 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-emerald-300 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                LIVE IN V1: Kotlin Decay Core + Privacy-Walled CaffeineAdvisoryAiService
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-['JetBrains_Mono'] text-[10px] font-bold text-[#ffb77f] uppercase">
                ROADMAP ARCHITECTURE PREVIEW: Shared Rust Core + iOS + Expanded Local LLMs
              </span>
            </div>
            <p className="font-['Manrope'] text-xs text-[#e4beb3]/85 leading-relaxed">
              Every stage below separates what ships today in V1 on Android &amp; Wear OS (<code className="font-['JetBrains_Mono'] text-[#ffb59e]">com.zoewave.probase.goswift</code>) from planned V2/V3 capabilities. Across both V1 and Roadmap, AI advisory never overrides deterministic ceiling or clearance math.
            </p>
          </div>

          {/* Interactive 4-Stage Architecture Inspector */}
          <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-5">
            <div>
              <h2 className="font-['Space_Grotesk'] text-lg sm:text-xl font-bold text-[#e5e1e4]">
                Four-Stage System Architecture (Live V1 &rarr; Roadmap)
              </h2>
              <p className="font-['Manrope'] text-xs sm:text-sm text-[#8d90a5] mt-1">
                Select any architectural layer to compare live V1 Android + Wear OS implementation against planned V2/V3 roadmap upgrades.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ARCH_STAGES.map((stage, idx) => (
                <button
                  key={stage.tag}
                  type="button"
                  onClick={() => setActiveArchStage(idx)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    activeArchStage === idx
                      ? 'bg-[#ff5a1f]/15 border-[#ff5a1f] text-[#e5e1e4]'
                      : 'bg-[#1c1b1d] border-[#282a36] text-[#8d90a5] hover:border-[#8d90a5]/60 hover:text-[#e5e1e4]'
                  }`}
                >
                  <div
                    className={`font-['JetBrains_Mono'] text-[10px] font-bold ${
                      activeArchStage === idx ? 'text-[#ff5a1f]' : 'text-[#ffb59e]'
                    }`}
                  >
                    {stage.tag}
                  </div>
                  <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4] mt-1">{stage.short}</div>
                  <div className="font-['Manrope'] text-[11px] text-[#8d90a5] mt-1 leading-snug">{stage.sub}</div>
                </button>
              ))}
            </div>

            <div className="p-5 rounded-xl bg-[#1c1b1d] border border-[#282a36] space-y-4">
              <h3 className="font-['Space_Grotesk'] text-base sm:text-lg font-bold text-[#e5e1e4]">
                {ARCH_STAGES[activeArchStage].title}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#0e0e10] border border-emerald-400/30 space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-emerald-300 uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    LIVE IN V1 (Available Now)
                  </span>
                  <ul className="space-y-2 text-xs font-['Manrope'] text-[#e5e1e4]/90">
                    {ARCH_STAGES[activeArchStage].liveBullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2 leading-relaxed">
                        <span className="material-symbols-outlined text-[15px] text-emerald-400 mt-0.5 shrink-0">
                          check_circle
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#16171d]/80 border border-dashed border-[#383a4a] space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-['JetBrains_Mono'] text-[10px] font-bold text-[#ffb77f] uppercase">
                    <span className="material-symbols-outlined text-[12px]">schedule</span>
                    ROADMAP (Planned / In Dev)
                  </span>
                  <ul className="space-y-2 text-xs font-['Manrope'] text-[#8d90a5]">
                    {ARCH_STAGES[activeArchStage].roadmapBullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2 leading-relaxed">
                        <span className="material-symbols-outlined text-[15px] text-[#ffb77f]/75 mt-0.5 shrink-0">
                          schedule
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Physical Delivery Spec & Logging Tiers (V1 vs Roadmap) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Physical Delivery & Formulation Safety */}
            <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
              <div>
                <div className="font-['JetBrains_Mono'] text-[11px] text-[#ffb59e]">
                  Formulation &amp; Delivery Engineering
                </div>
                <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mt-0.5">
                  Metered 10 mg Spray vs. Caffeinated Gum
                </h3>
              </div>

              <div className="space-y-3 text-xs font-['Manrope'] text-[#e4beb3]/85">
                <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                  <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[#ffb77f] font-bold">
                    <span>Metered Oral Spray (10 mg / actuation)</span>
                    <span>kₐ = 2.06 /h · F ≈ 0.99</span>
                  </div>
                  <p className="text-[#8d90a5] leading-relaxed">
                    Per McCarthy et al. (Feb 2025, n = 14, 60 mg), liquid sprays match swallowed beverages in time-to-peak (~90 min). Their real edge is exact 10 mg volumetric fractionation (eliminating café coffee’s 8–9&times; variance), zero sugar, and zero liquid bloat.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                  <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[#00f0ff] font-bold">
                    <span>Caffeinated Chewing Gum (20–40 mg, ≥5m chew)</span>
                    <span>kₐ = 3.21 /h · F ≈ 0.72</span>
                  </div>
                  <p className="text-[#8d90a5] leading-relaxed">
                    Sustained 5-minute mastication releases ~85% of caffeine (96% by 10 min), yielding a biphasic plasma profile (~10 min early buccal peak &amp; ~45 min secondary GI peak in 9/14 subjects ·{' '}
                    <span className="text-fuchsia-300/90">plasma sampling model: experimental work in progress</span>) when rapid onset is desired.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#ff5a1f]/40 space-y-1.5">
                  <div className="font-['JetBrains_Mono'] text-[#ff5a1f] font-bold">
                    DSHEA Hardware Safety Payload Spec
                  </div>
                  <p className="text-[#e4beb3]/85 leading-relaxed">
                    Aligned with FDA’s 2018 Highly Concentrated Caffeine Guidance and DSHEA 21 CFR &sect; 101.36, the pocket spray specifies a sealed, non-refillable 10 mg metered actuator, a hard <strong>500 mg maximum total bottle payload (50 sprays)</strong>, and opaque child-resistant packaging.{' '}
                    <span className="text-fuchsia-300/90">
                      (Clinical toxicology rationale—1 g acute toxicity threshold, 2 g hospitalization, 3–5+ g lethality—is retained for hardware safety engineering as experimental work in progress.)
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Capture Hierarchy: V1 Live vs Roadmap */}
            <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
              <div>
                <div className="font-['JetBrains_Mono'] text-[11px] text-[#00f0ff]">
                  Fast Intake Capture Progression
                </div>
                <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mt-0.5">
                  Logging Triggers: Live in V1 &rarr; Roadmap
                </h3>
              </div>

              <div className="space-y-2.5 text-xs font-['Manrope']">
                <div className="p-3.5 rounded-xl bg-[#0e0e10] border border-emerald-400/35">
                  <div className="flex items-center justify-between gap-2 font-['JetBrains_Mono'] font-bold text-emerald-300">
                    <span>Tier A — 1-Tap Phone &amp; Wear OS Logging</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-[9px]">
                      LIVE IN V1
                    </span>
                  </div>
                  <p className="text-[#e4beb3]/85 mt-1">
                    Fast 1-tap shot &amp; hydration logging directly on Android phone and Pixel Watch / Wear OS, persisted offline-first in local Room + DataStore.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#16171d]/80 border border-dashed border-[#383a4a]">
                  <div className="flex items-center justify-between gap-2 font-['JetBrains_Mono'] font-bold text-[#ffb77f]">
                    <span>Tier B — Lock Screen, Widgets &amp; iOS Live Activities</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-[9px]">
                      ROADMAP
                    </span>
                  </div>
                  <p className="text-[#8d90a5] mt-1">
                    Planned Lock Screen quick-log triggers, iOS Live Activities, Apple Watch complications, and WidgetKit timeline glances.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#16171d]/80 border border-dashed border-[#383a4a]">
                  <div className="flex items-center justify-between gap-2 font-['JetBrains_Mono'] font-bold text-[#ffb77f]">
                    <span>Tier C — Barcode Scanning &amp; Multimodal Capture</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-[9px]">
                      ROADMAP
                    </span>
                  </div>
                  <p className="text-[#8d90a5] mt-1">
                    Planned on-device barcode lookup, label OCR, and local photo/voice intake capture for packaged beverages.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#16171d]/80 border border-dashed border-[#383a4a]">
                  <div className="flex items-center justify-between gap-2 font-['JetBrains_Mono'] font-bold text-[#8d90a5]">
                    <span>Tier D — Passive NFC Bottle Tap Trigger</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-[9px] text-[#ffb77f]">
                      ROADMAP
                    </span>
                  </div>
                  <p className="text-[#8d90a5] mt-1">
                    Planned passive NFC tap on the pocket flask to log a 10 mg actuation with near-zero manual friction.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: PRIVACY WALL, WELLNESS GUARDRAILS & COMPLIANCE ==================== */}
      {activeSubTab === 'regulatory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Live V1 Guardrail Tester + Experimental 4-Gate Safety Prototype */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live V1 Configurable Wellness Guardrail & Privacy-Wall Tester */}
            <div className="p-6 rounded-xl bg-[#121318] border border-emerald-400/30 space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-['JetBrains_Mono'] text-[11px] text-emerald-300 font-bold">
                    Deterministic Kotlin Guardrails
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[9px] font-bold text-emerald-300">
                    LIVE IN V1
                  </span>
                </div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mt-0.5">
                  Configurable Ceiling &amp; Bedtime Cutoff Tester
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                  Test how our offline-first Kotlin estimator evaluates your locally configured daily ceiling and bedtime cutoff—independently of our privacy-walled AI advisory layer.
                </p>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="daily-ceiling" className="block font-['JetBrains_Mono'] text-[#ffb59e] mb-1.5">
                      Daily Ceiling (mg)
                    </label>
                    <input
                      id="daily-ceiling"
                      type="number"
                      min={100}
                      max={400}
                      step={25}
                      value={dailyCeilingMg}
                      onChange={(e) => setDailyCeilingMg(parseInt(e.target.value || '400', 10))}
                      className="w-full rounded-lg border border-[#282a36] bg-[#1c1b1d] px-3 py-2 font-['JetBrains_Mono'] tabular-nums text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f]"
                    />
                  </div>
                  <div>
                    <label htmlFor="planned-intake" className="block font-['JetBrains_Mono'] text-[#ffb59e] mb-1.5">
                      Planned 24h Total (mg)
                    </label>
                    <input
                      id="planned-intake"
                      type="number"
                      min={0}
                      max={600}
                      step={20}
                      value={plannedIntakeMg}
                      onChange={(e) => setPlannedIntakeMg(parseInt(e.target.value || '0', 10))}
                      className="w-full rounded-lg border border-[#282a36] bg-[#1c1b1d] px-3 py-2 font-['JetBrains_Mono'] tabular-nums text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bedtime-target" className="block font-['JetBrains_Mono'] text-[#ffb59e] mb-1.5">
                      Bedtime Target
                    </label>
                    <select
                      id="bedtime-target"
                      value={bedtimeTargetMg}
                      onChange={(e) => setBedtimeTargetMg(parseInt(e.target.value, 10) as 35 | 50)}
                      className="w-full rounded-lg border border-[#282a36] bg-[#1c1b1d] px-3 py-2 font-['JetBrains_Mono'] text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f] cursor-pointer"
                    >
                      <option value={50}>Standard (≤50 mg)</option>
                      <option value={35}>Slower Pace (≤35 mg)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="hours-before-bed" className="block font-['JetBrains_Mono'] text-[#ffb59e] mb-1.5">
                      Hours Before Bed
                    </label>
                    <input
                      id="hours-before-bed"
                      type="number"
                      min={1}
                      max={16}
                      step={1}
                      value={hoursBeforeBed}
                      onChange={(e) => setHoursBeforeBed(parseInt(e.target.value || '8', 10))}
                      className="w-full rounded-lg border border-[#282a36] bg-[#1c1b1d] px-3 py-2 font-['JetBrains_Mono'] tabular-nums text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f]"
                    />
                  </div>
                </div>
              </div>

              <div
                className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1.5 ${
                  guardrailEvaluation.tone === 'stop'
                    ? 'bg-rose-950/40 border-rose-500/50 text-rose-200'
                    : guardrailEvaluation.tone === 'caution'
                    ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                    : 'bg-emerald-500/10 border-emerald-400/40 text-[#e5e1e4]'
                }`}
              >
                <div className="font-['JetBrains_Mono'] font-bold">{guardrailEvaluation.heading}</div>
                <p className="font-['Manrope'] opacity-90">{guardrailEvaluation.detail}</p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#0e0e10] border border-[#282a36] text-[11px] font-['Manrope'] text-[#8d90a5] leading-relaxed">
                <strong className="text-[#00f0ff]">Strict Privacy Wall Verified:</strong> Raw Android Health Connect records stay strictly in local Room + DataStore storage (with Leave-No-Trace backup exclusion) and are never exposed to <code className="font-['JetBrains_Mono'] text-[#ffb59e]">CaffeineAdvisoryAiService</code>.
              </div>
            </div>

            {/* Restored Experimental Work in Progress: 4-Gate Pharmacological Safety Gate Tester */}
            <div className="p-6 rounded-xl bg-fuchsia-950/15 border border-dashed border-fuchsia-400/35 space-y-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-fuchsia-300 uppercase">
                    <span className="material-symbols-outlined text-[12px]">science</span>
                    EXPERIMENTAL WORK IN PROGRESS
                  </span>
                  <span className="font-['JetBrains_Mono'] text-[10px] text-[#8d90a5]">R&amp;D Lab Prototype</span>
                </div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mt-1">
                  4-Gate Pharmacological Safety Tester
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                  Experimental R&amp;D screening logic exploring age (&lt;18), pregnancy/lactation (200 mg cap), CYP1A2 drug-interaction inhibitors, and hepatic impairment hard stops. Not active in V1 consumer wellness app.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="exp-age" className="block font-['JetBrains_Mono'] text-fuchsia-300 mb-1.5">
                      Age (Years)
                    </label>
                    <input
                      id="exp-age"
                      type="number"
                      min={12}
                      max={90}
                      value={expAge}
                      onChange={(e) => setExpAge(parseInt(e.target.value || '18', 10))}
                      className="w-full rounded-lg border border-fuchsia-400/30 bg-[#1c1b1d] px-3 py-2 font-['JetBrains_Mono'] tabular-nums text-[#e5e1e4] focus:outline-none focus:border-fuchsia-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="exp-planned-mg" className="block font-['JetBrains_Mono'] text-fuchsia-300 mb-1.5">
                      Planned 24h (mg)
                    </label>
                    <input
                      id="exp-planned-mg"
                      type="number"
                      min={0}
                      max={600}
                      step={20}
                      value={expPlannedMg}
                      onChange={(e) => setExpPlannedMg(parseInt(e.target.value || '0', 10))}
                      className="w-full rounded-lg border border-fuchsia-400/30 bg-[#1c1b1d] px-3 py-2 font-['JetBrains_Mono'] tabular-nums text-[#e5e1e4] focus:outline-none focus:border-fuchsia-400"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="exp-condition" className="block font-['JetBrains_Mono'] text-fuchsia-300 mb-1.5">
                    Physiological / CYP1A2 Modifier (Experimental WIP)
                  </label>
                  <select
                    id="exp-condition"
                    value={expCondition}
                    onChange={(e) => setExpCondition(e.target.value as 'none' | 'pregnant' | 'inhibitor' | 'hepatic')}
                    className="w-full rounded-lg border border-fuchsia-400/30 bg-[#1c1b1d] px-3 py-2 font-['JetBrains_Mono'] text-[#e5e1e4] focus:outline-none focus:border-fuchsia-400 cursor-pointer"
                  >
                    <option value="none">None (Baseline Adult Reference)</option>
                    <option value="pregnant">Pregnancy / Lactation (200 mg Ceiling)</option>
                    <option value="inhibitor">CYP1A2 Inhibitor (Fluvoxamine / Fluoroquinolones / Mexiletine)</option>
                    <option value="hepatic">Chronic Hepatic Impairment / Cirrhosis</option>
                  </select>
                </div>
              </div>

              <div
                className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1.5 ${
                  experimentalGateEvaluation.tone === 'stop'
                    ? 'bg-rose-950/40 border-rose-500/50 text-rose-200'
                    : experimentalGateEvaluation.tone === 'caution'
                    ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                    : 'bg-fuchsia-500/10 border-fuchsia-400/40 text-fuchsia-100'
                }`}
              >
                <div className="font-['JetBrains_Mono'] font-bold">{experimentalGateEvaluation.heading}</div>
                <p className="font-['Manrope'] opacity-90">{experimentalGateEvaluation.detail}</p>
              </div>
            </div>
          </div>

          {/* Privacy & Compliance Matrix */}
          <div className="lg:col-span-7 p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Privacy, Platform &amp; Wellness Compliance Matrix
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-0.5">
                  Active V1 Android &amp; Wear OS controls, planned cross-platform governance, and experimental international R&amp;D compliance tracking.
                </p>
              </div>

              <div className="inline-flex rounded-lg bg-[#1c1b1d] p-1 border border-[#282a36] overflow-x-auto shrink-0">
                {[
                  { id: 'all', label: 'All (9)' },
                  { id: 'live', label: 'Live V1 (4)' },
                  { id: 'roadmap', label: 'Roadmap (2)' },
                  { id: 'experimental', label: 'Exp. WIP (3)' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setComplianceFilter(f.id as 'all' | 'live' | 'roadmap' | 'experimental')}
                    className={`px-2.5 py-1 rounded font-['JetBrains_Mono'] text-[11px] whitespace-nowrap cursor-pointer transition-colors ${
                      complianceFilter === f.id
                        ? 'bg-[#ff5a1f] text-[#0e0e10] font-bold'
                        : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredCompliance.map((item) => (
                <div
                  key={item.regime}
                  className={`p-4 rounded-xl border space-y-1.5 ${
                    item.status === 'LIVE IN V1'
                      ? 'bg-[#1c1b1d] border-[#282a36]'
                      : item.status === 'ROADMAP'
                      ? 'bg-[#16171d]/75 border-dashed border-[#383a4a]'
                      : 'bg-fuchsia-950/15 border-dashed border-fuchsia-400/35'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">{item.regime}</div>
                    <span
                      className={`px-2 py-0.5 rounded-full border font-['JetBrains_Mono'] text-[9px] font-bold uppercase ${
                        item.status === 'LIVE IN V1'
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                          : item.status === 'ROADMAP'
                          ? 'bg-amber-500/10 border-amber-400/30 text-[#ffb77f]'
                          : 'bg-fuchsia-500/15 border-fuchsia-400/40 text-fuchsia-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
                    <strong className="text-[#ffb77f]">Requirement: </strong>
                    {item.trigger}
                  </p>
                  <p className="font-['Manrope'] text-xs text-[#e4beb3]/90 leading-relaxed">
                    <strong className="text-[#00f0ff]">Engineering Control: </strong>
                    {item.control}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Non-Medical Personal Wellness Disclaimer + Action Bar */}
      <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed max-w-3xl">
          <strong className="text-[#e5e1e4]">Personal Wellness Estimator — Non-Medical Disclaimer:</strong> GoSwift / Hummingbird Fuel (<code className="font-['JetBrains_Mono'] text-[#ffb59e]">com.zoewave.probase.goswift</code>) is an offline-first personal wellness tool designed for daytime energy awareness, hydration tracking, and evening wind-down. All estimated caffeine remaining curves and cutoffs are personal wellness estimates—not medical advice—and the app is not a medical device.
        </p>

        <div className="flex items-center gap-2.5 shrink-0">
          {onSimulateSpray && (
            <button
              type="button"
              onClick={onSimulateSpray}
              className="px-4 py-2 rounded-lg bg-[#1c1b1d] border border-[#282a36] hover:border-[#ffb59e] text-[#ffb59e] font-['JetBrains_Mono'] text-xs cursor-pointer transition-colors whitespace-nowrap"
            >
              Simulate 10 mg Mist
            </button>
          )}
          {onOrderClick && (
            <button
              type="button"
              onClick={onOrderClick}
              className="px-4 py-2 rounded-lg bg-[#ff5a1f] hover:bg-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
            >
              Explore Hardware Catalog
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
