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

type PhenotypeKey = 'avg' | 'slow' | 'fast' | 'smoker' | 'ocs' | 'pregnant' | 'fluvoxamine';
type DoseFormat = 'spray' | 'gum';

interface DoseEvent {
  id: string;
  time: number;
  mg: number;
  format: DoseFormat;
}

interface PhenotypeSpec {
  label: string;
  thalf: number;
  bedCap: number;
  dailyCap: number;
  hardStop: boolean;
  note: string;
}

const PHENOTYPES: Record<PhenotypeKey, PhenotypeSpec> = {
  avg: {
    label: 'Healthy Non-Smoker',
    thalf: 5.0,
    bedCap: 50,
    dailyCap: 400,
    hardStop: false,
    note: 'Baseline hepatic CYP1A2 clearance (5.0 h mean; 1.5–9.5 h range). Bedtime residual ceiling 50 mg; rolling 24h cap 400 mg.',
  },
  slow: {
    label: 'Slow CYP1A2 Metabolizer',
    thalf: 7.5,
    bedCap: 35,
    dailyCap: 400,
    hardStop: false,
    note: 'Slow hepatic clearance (7.5 h). Tighter 35 mg bedtime residual ceiling prevents nocturnal slow-wave sleep suppression.',
  },
  fast: {
    label: 'Fast CYP1A2 Metabolizer',
    thalf: 3.0,
    bedCap: 50,
    dailyCap: 400,
    hardStop: false,
    note: 'Rapid CYP1A2 clearance (3.0 h). Clears daytime doses rapidly with minimal evening carryover at 23:00 bedtime.',
  },
  smoker: {
    label: 'Tobacco Smoker (+56% CYP1A2)',
    thalf: 3.2,
    bedCap: 50,
    dailyCap: 400,
    hardStop: false,
    note: 'Polycyclic aromatic hydrocarbons induce CYP1A2 (+56% clearance, t½ ~3.2 h). Prompts recalibration upon smoking cessation.',
  },
  ocs: {
    label: 'Estrogen Oral Contraceptives',
    thalf: 7.5,
    bedCap: 35,
    dailyCap: 400,
    hardStop: false,
    note: 'Ethinyl estradiol inhibits CYP1A2 (+40–94% half-life prolongation). Extends cutoff window ≥8–10 hours before bedtime.',
  },
  pregnant: {
    label: 'Pregnancy / Lactation',
    thalf: 12.0,
    bedCap: 35,
    dailyCap: 200,
    hardStop: false,
    note: 'Progressive 3rd-trimester half-life up to 12–16 h (3–4× non-pregnant). Hard EFSA/WHO daily ceiling locked at 200 mg/day.',
  },
  fluvoxamine: {
    label: 'Fluvoxamine / Hepatic Impairment',
    thalf: 36.0,
    bedCap: 35,
    dailyCap: 0,
    hardStop: true,
    note: 'HARD SAFETY STOP: Fluvoxamine cuts clearance 80–91% (t½ 31–56 h); cirrhosis extends t½ to 8–14 h. Automated dosing disabled.',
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
    shortTitle: '1. Spray PK Evidence',
    title: 'Calibrate Oral Spray Claims to February 2025 Pharmacokinetic Evidence',
    domain: 'Clinical Pharmacokinetics · McCarthy et al. (2025)',
    finding:
      'Orally ingested caffeine is already ~99% bioavailable with negligible hepatic first-pass loss (Vd ≈ 0.67 L/kg, or ~46.9 L for a 70 kg adult). A February 2025 randomized crossover trial (McCarthy et al., n = 14, 60 mg) proved commercial sublingual caffeine mouth sprays do not raise serum caffeine faster or yield higher AUC than coffee or energy drinks (Tmax ~90 min, p = 0.06; no elevation vs. baseline at 5 min, p = 0.50) because sprays are swallowed too rapidly for sustained mucosal absorption (kₐ = 2.06 /h).',
    engineering:
      'Position metered oral spray honestly around exact 10 mg/actuation dose determinism (eliminating retail coffee’s 8–9× variance), zero liquid bloat or calories, portability, and a sealed 500 mg max bottle safety payload. When true ~10–15 min onset is needed, caffeinated chewing gum chewed ≥5 min (kₐ = 3.21 /h, ~85% release in 5 min, biphasic peaks near ~10 min & ~45 min in 9/14 subjects, F ≈ 0.64–0.77) provides genuine buccal transport.',
  },
  {
    id: 1,
    shortTitle: '2. Timing Myths & Sport',
    title: 'Debunk Morning Delay Folklore & Model Evening Exercise Trade-Offs',
    domain: 'Circadian Neurobiology · Antonio et al. (2024) & ISSN (2021)',
    finding:
      'Antonio et al. (2024 JISSN) concluded the viral advice to delay morning caffeine 90–120 minutes after waking lacks scientific support: caffeine raises cortisol ~30% even when delayed, habitual users (≥200 mg/day) habituate, adenosine does not continue declining after waking, and a 2-hour delay pushes afternoon dosing closer to bedtime. Separately, ISSN (Guest et al., 2021) sets ergogenic sport doses at 3–6 mg/kg (min 2 mg/kg) 60 min pre-workout, yet 250 mg at 17:00 leaves 130.1–176.5 mg active at 23:00.',
    engineering:
      'Tie Dose 1 timing directly to wearable sleep debt: after a short night (<6.5 h, elevated Process S), deploy an immediate waking microdose; after restorative sleep, apply a gentle 45–60 min ramp so microdose budget stays available for the mid-afternoon dip. For late-day training past cutoff, trigger Performance vs. Sleep Trade-Off Mode (defaulting to caffeine-free carbohydrate/hydration prompts or a strict 2–3 mg/kg floor for key evening competitions).',
  },
  {
    id: 2,
    shortTitle: '3. General Wellness Scope',
    title: 'Decouple Consumer Bio-Control from "Rx" & Invasive Microneedle Tracks',
    domain: 'FDA Jan 6, 2026 Guidance · EU MDR Rule 11',
    finding:
      'Under the FDA’s updated General Wellness: Policy for Low Risk Devices guidance (January 6, 2026), non-invasive biometric wellness apps qualify for enforcement discretion strictly when limited to healthy-lifestyle claims (daytime energy management, workout readiness, sleep wellness). The 2026 guidance explicitly excludes minimally invasive microneedles (e.g., 0.35 mm transdermal ISF/CGM disks) and disease-treatment claims (insomnia, ADHD, chronic fatigue) from low-risk status.',
    engineering:
      'Keep consumer circadian bio-control strictly non-invasive and wellness-scoped—removing clinical "Rx" terminology and disease indications so software remains outside FDA Software as a Medical Device (SaMD), EU MDR Rule 11 Class IIa, and EU AI Act High-Risk classification while enforcing 4 non-overridable Rust pharmacological safety gates.',
  },
  {
    id: 3,
    shortTitle: '4. Sub-10s Logging UX',
    title: 'Engineer Around the 30-Second Logging Attrition Cliff',
    domain: 'Human-Factors Telemetry · Nutrola Jan 2026 Cohort (n = 12,400)',
    finding:
      'Manual intake logging collapses daily adherence: observational cohort data across 12,400 nutrition-app users (Nutrola, Jan 2026) showed each +1 minute of logging time correlated with an ~8 percentage-point drop in 30-day retention, whereas 8-second AI photo capture retained at 2.5× and 14-second voice capture at 2.2× the rate of manual entry.',
    engineering:
      'Because microdosing logs multiple daily events, architect a 4-tier sub-10s capture pipeline: Tier A (<2s 1-tap Watch/Live Activity confirm), Tier B (<5s on-device Vision/ML Kit barcode & label OCR with ±20% café brew variance propagation), Tier C (<10s on-device multimodal photo/voice), and Tier D (v2 passive NFC bottle tap or low-power BLE actuation cap).',
  },
];

const RETENTION_BARS = [
  { label: 'Manual Entry (>60s)', value: 1.0, color: '#8d90a5', note: 'Baseline manual search & form input' },
  { label: '14s Voice AI Log', value: 2.2, color: '#ffb77f', note: 'Hold-to-speak on-device parsing' },
  { label: '8s Photo AI Log', value: 2.5, color: '#ff5a1f', note: 'Vision / multimodal cup & can capture' },
  { label: '<2s 1-Tap Watch', value: 2.9, color: '#00f0ff', note: 'Live Activity & complication microdose tap' },
];

const CYP1A2_PRIORS = [
  {
    modifier: 'Healthy Non-Smoking Adult',
    mechanism: 'Baseline hepatic CYP1A2 (95% clearance; 89% genetic AUC variance)',
    effect: 'Mean ~5.0 h (range 1.5–9.5 h; EFSA 2–8 h); ~105–107 mL/min',
    guardrail: 'Prior 5.0 h (SD 1.5 h); adult cap ≤400 mg/day; bedtime ≤50 mg',
    severity: 'normal',
  },
  {
    modifier: 'Tobacco Smoking',
    mechanism: 'Polycyclic aromatic hydrocarbons induce hepatic CYP1A2',
    effect: 'Clearance +56%; half-life drops ~30–60% (~2.5–4.0 h)',
    guardrail: 'Prior 3.2 h (SD 0.9 h); prompts recalibration upon cessation',
    severity: 'normal',
  },
  {
    modifier: 'Estrogen Oral Contraceptives',
    mechanism: 'Ethinyl estradiol inhibits CYP1A2 independently of dose',
    effect: 'Half-life prolonged +40–94% (~5.0–8.5+ h)',
    guardrail: 'Prior 7.5 h (SD 1.5 h); bedtime ≤35 mg; cutoff ≥8–10 h',
    severity: 'caution',
  },
  {
    modifier: 'Pregnancy / Lactation',
    mechanism: 'Estrogen/progestin CYP1A2 suppression; fetus cannot metabolize caffeine',
    effect: 'Half-life rises progressively up to 16 h (3–4× by 3rd trimester)',
    guardrail: 'Hard daily cap locked ≤200 mg/day (EFSA/WHO); slow prior',
    severity: 'caution',
  },
  {
    modifier: 'CYP1A2 Inhibitor Drugs',
    mechanism: 'Potent enzyme blockade (fluvoxamine, fluoroquinolones, pipemidic acid, mexiletine)',
    effect: 'Fluvoxamine cuts clearance 80–91% (9.1–21 mL/min); t½ extends to 31–56 h',
    guardrail: 'HARD SAFETY STOP: Automated dosing disabled; clinician notice',
    severity: 'stop',
  },
  {
    modifier: 'Chronic Hepatic Impairment',
    mechanism: 'Reduced functional hepatocyte clearance (cirrhosis / viral hepatitis)',
    effect: 'Markedly prolonged elimination (~8.0–14.0 h in Class C cirrhosis)',
    guardrail: 'HARD SAFETY STOP: Passive manual logging only; medical supervision',
    severity: 'stop',
  },
];

const WEARABLES_MATRIX = [
  {
    name: 'Apple Watch & iPhone (iOS 27 / watchOS 27)',
    path: 'Native HealthKit (On-Device)',
    metrics:
      'Sleep stages, SDNN + new iOS 27 heartRateVariabilityRMSSD, 5-sec HR (Series 12/Ultra 4: up to 17,280 samples/day), HRV up to 288 readings/day, Workouts',
    gotcha:
      'Request explicit new authorization for heartRateVariabilityRMSSD; older watches on watchOS 27 emit SDNN only. Re-register enableBackgroundDelivery on every launch and ingest deltas via HKAnchoredObjectQuery. Never store HealthKit data in CloudKit.',
  },
  {
    name: 'Android Ecosystem (Pixel, Galaxy Ring/Watch, Wear OS)',
    path: 'Native Health Connect (Android 16 / API 36)',
    metrics: 'SleepSessionRecord stages, RHR, RMSSD HRV (when written by source app), Exercise, SpO2, Respiratory Rate',
    gotcha:
      'Target API 36 enforced Aug 31, 2026. Declare separate background-read and history-read permissions plus a dedicated privacy policy activity or Android revokes permissions in the field. Use WorkManager 15-min deferred syncs.',
  },
  {
    name: 'Fitbit & Google Health Cloud',
    path: 'Google Health API v4 (OAuth 2.0 + Webhooks)',
    metrics: 'Sleep stages, HR, RHR, HRV, VO2 max, Respiratory Rate, SpO2, Workouts',
    gotcha:
      'Legacy Fitbit Web API & OAuth shut down Nov 2, 2026 (HTTP 410 Gone); Google Fit REST API ends after 2026. Build source-priority deduplication across aggregated Google Health sources; Fitbit does not write sleep/HRV to Apple Health on iOS.',
  },
  {
    name: 'Oura Ring (Gen 3 / 4 / 5)',
    path: 'Oura API v2 (OAuth 2.0 PKCE + Webhooks)',
    metrics: 'Sleep stages, latency, efficiency, overnight RMSSD HRV (CCC 0.99 vs ECG), lowest HR (CCC 0.98), temperature, Readiness',
    gotcha:
      'Personal access tokens deprecated Dec 2025; 5,000 req / 5 min limit. 10-user sandbox cap until production review approval. Single-use refresh tokens require atomic DB storage; sleep syncs only after user opens the Oura app.',
  },
  {
    name: 'WHOOP (4.0 / 5.0 / MG)',
    path: 'WHOOP API v2 (HMAC-SHA256 Webhooks)',
    metrics: 'Sleep performance & stages, Recovery score, overnight RMSSD HRV, RHR, Respiratory Rate, Strain, Skin Temp',
    gotcha:
      'v1 webhooks removed. Recovery webhook ID is the associated sleep UUID. Acknowledge thin signed webhooks 2xx in <1 s, deduplicate on trace_id, handle rotating refresh tokens atomically, and run daily reconciliation jobs.',
  },
  {
    name: 'Garmin Watches',
    path: 'Garmin Connect Developer Program (OAuth 2.0 PKCE Push/Ping)',
    metrics: 'Sleep summaries & stages, overnight RMSSD HRV, Body Battery, Stress, RHR, 100+ sport types',
    gotcha:
      'Push-only on base tier without historical backfill; Agreement Section 5.6 bars medical-device positioning. Always ship HealthKit/Health Connect fallback (noting Garmin omits Body Battery and HRV status from Health Connect writes).',
  },
];

const ARCH_STAGES = [
  {
    tag: 'STAGE 01 · INGESTION',
    short: 'Biometric Telemetry Layer',
    sub: 'HealthKit iOS 27 + Health Connect API 36 + Cloud Webhooks',
    title: 'Stage 1: Biometric Telemetry Layer (Hybrid Native + Selective Cloud)',
    summary:
      'Captures sleep sessions, TST, RHR, RMSSD/SDNN HRV, and workouts directly on-device for Apple Watch and Android Health Connect, paired with cloud webhook ingestion for Oura v2, WHOOP v2, Google Health API v4, and Garmin.',
    bullets: [
      'Idempotent event ledger keyed by (user_id, provider, local_sleep_date, record_uuid) with source-priority deduplication handles 12–24h delayed wearable syncs and timezone jumps cleanly.',
      'Strict HRV metric isolation: SDNN and RMSSD are never merged or converted across brands; every observation is tagged with (source_device, hrv_metric_type) and normalized via rolling 21-day within-device z-scores.',
      'Backfilled sleep or HRV arrivals automatically trigger deterministic re-evaluation of the user’s Bayesian posterior and updated daily caffeine cutoff.',
    ],
  },
  {
    tag: 'STAGE 02 · RUST ENGINE',
    short: 'Shared Rust Bio-Engine',
    sub: 'hbf-core + hbf-ffi via Mozilla UniFFI (iOS, Android NDK, Server)',
    title: 'Stage 2: Shared Rust Bio-Engine (hbf-core + hbf-ffi via Mozilla UniFFI)',
    summary:
      'Single deterministic Rust workspace compiled via Mozilla UniFFI into an iOS/watchOS XCFramework (.a), Android NDK library (.so with mandatory 16 KB page alignment), and cloud API binary alongside PostgreSQL + TimescaleDB.',
    bullets: [
      'Zero mathematical drift across offline mobile sessions, Apple Watch/Wear OS companions, and server-side wearable webhook workers.',
      'Executes 5-minute continuous-time Bateman PK superposition, extended Borbély–UMP alertness/sleep-debt curves, constrained microdose optimization, nightly 2D Student-t (ν = 3) Bayesian updates, and 4 hard safety gates.',
      'Kept behind thin Swift protocols and Kotlin interfaces so SwiftUI and Jetpack Compose ViewModels remain unit-testable with fakes and CPU-heavy optimizations execute cleanly off MainActor / UI threads.',
    ],
  },
  {
    tag: 'STAGE 03 · HYBRID AI',
    short: '3-Tier Hybrid AI Layer',
    sub: 'Apple Foundation Models / Gemini Nano → PCC / Flash-Lite → Reasoning',
    title: 'Stage 3: Three-Tier Hybrid On-Device / Cloud AI Layer',
    summary:
      'Enforces one foundational safety invariant: never delegate pharmacokinetic arithmetic, dosage sizing, or safety limits to an LLM. Deterministic Rust computes the allowable dose envelope while LLMs handle <10s multimodal intake capture and empathetic behavioral coaching.',
    bullets: [
      'Tier 1 (On-Device, Offline, Zero Data Egress): Apple Foundation Models (iOS 26/27 @Generable structs, ToolCallingMode, OCRTool, BarcodeReaderTool within 4,096-token session window) & Android ML Kit GenAI / Gemini Nano 3/4 (up to 940 tokens/sec prefix speed).',
      'Tier 2 (Private Cloud & Lightweight Cloud): Apple Private Cloud Compute & Gemini Flash-Lite / current-gen lightweight equivalents for multimodal café photo logging on ineligible devices and overnight batch insight digests.',
      'Tier 3 (Reasoning Escalation): Gemini 3 Flash or GPT-5 mini for multi-turn coaching Q&A, jet-lag circadian shift plans, and multi-day HRV/sleep anomaly explanations using strictly anonymized, user-consented summary JSON (e.g., hrv_zscore: -1.4, residual_bed_mg: 92).',
    ],
  },
  {
    tag: 'STAGE 04 · OS LOOP',
    short: 'Glanceable OS Surfaces & JITAI',
    sub: '8h Live Activity, 32-Slot Watch Timeline, Contextual Bandit ≤3 Nudges',
    title: 'Stage 4: Glanceable OS Surfaces, Constrained JITAI & Sub-10s Logging',
    summary:
      'Delivers <2-second microdose confirmation and high-relevance circadian nudges engineered strictly within iOS ActivityKit, WidgetKit, and watchOS reload budgets.',
    bullets: [
      '8-Hour "Daily Fuel Window" iOS Live Activity starts on Dose 1 and runs through afternoon Last Call (matching ActivityKit’s 8h active ceiling + 4h stale window), using apns-priority: 5 for routine updates and priority: 10 strictly for cutoff warnings.',
      'WidgetKit & watchOS Complications pre-compute a single 32-entry TimelineProvider batch spaced 15 minutes apart covering 8 hours of deterministic Bateman decay per log event—consuming <6 reloads/day inside the 40–70/day OS budget, tested at 1 Hz Always-On Display.',
      'Constrained Contextual Bandit JITAI evaluates locally every 30 minutes (alertness slope, focus blocks, workout schedule, minutes to Last Call, current A(t)) while enforcing a hard cap of ≤3 active push prompts/day.',
    ],
  },
];

const COMPLIANCE_ITEMS = [
  {
    category: 'device',
    regime: 'FDA General Wellness Policy (Updated Jan 6, 2026)',
    trigger:
      'Non-invasive biometric wellness trackers qualify for enforcement discretion only when low-risk and limited to healthy-lifestyle claims. Minimally invasive microneedles are explicitly excluded.',
    control:
      'Restrict all product copy to "daytime energy management, workout readiness, and sleep wellness." Prohibit disease claims (insomnia, sleep apnea, ADHD, anxiety, chronic fatigue) and isolate any microneedle/CGM R&D under a separate regulated clinical track.',
  },
  {
    category: 'device',
    regime: 'EU MDR Annex VIII Rule 11 & EU AI Act',
    trigger:
      'Software informing diagnostic or therapeutic decisions defaults to MDR Class IIa (Notified Body + ISO 13485 + IEC 62304), automatically triggering EU AI Act Article 6(1) High-Risk AI duties (effective Aug 2, 2028).',
    control:
      'Maintain a strict non-medical general wellness intended purpose across EU listings and documentation; include Regulation (EU) No 1169/2011 Annex III caffeine warnings on physical microdose spray labeling.',
  },
  {
    category: 'privacy',
    regime: 'FTC Health Breach Notification Rule (2024 Final Rule)',
    trigger:
      'Non-HIPAA wellness apps pulling multi-source inputs (wearable + manual logs) qualify as PHRs; disclosing identifiable health data via ad pixels or unvetted analytics SDKs is a reportable breach (60-day notice if ≥500 affected).',
    control:
      'Zero third-party ad SDKs, tracking pixels, or unvetted behavioral analytics SDKs on any screen touching sleep, HRV, or caffeine logs.',
  },
  {
    category: 'stores',
    regime: 'Apple App Store Guideline 5.1.3 & DPLA 3.3.3',
    trigger:
      'Prohibits storing personal health information in iCloud/CloudKit (5.1.3(ii) / 3.3.3(D)), bans HealthKit for ads, and requires explicit opt-in consent before sending HealthKit-derived summaries to third-party AI (5.1.3(i) / 3.3.3(H)).',
    control:
      'Store raw HealthKit data strictly on-device or in an encrypted zero-retention backend (never CloudKit). Default coaching to on-device Foundation Models / PCC; gate third-party cloud LLM coaching behind an explicit opt-in toggle.',
  },
  {
    category: 'stores',
    regime: 'Google Play Health Apps Policy (2026)',
    trigger:
      'Target Android 16 (API 36) enforced Aug 31, 2026; per-permission Health Connect justification & affirmative Limited Use statement; prominent non-medical disclaimer in paragraph 1; identical non-PDF privacy URL across Console, in-app, web, and Health Connect activity.',
    control:
      'Place "This app is not a medical device and does not diagnose, treat, or prevent any condition" in paragraph 1; request minimal Health Connect scopes (Sleep, HR, HRV, Exercise only—exclude clinical labs and medications).',
  },
  {
    category: 'privacy',
    regime: 'GDPR Article 9 & Washington MHMDA',
    trigger:
      'Mandates explicit opt-in consent for sensitive health data; Washington MHMDA requires separate, specific affirmative consent for collection and again for sharing plus rapid full deletion.',
    control:
      'Non-dismissible affirmative consent dialogs prior to biometric sync + 1-click "Delete Account & All Health Data" cascading to TimescaleDB, caches, and Garmin’s DELETE /wellness-api/rest/user/registration endpoint.',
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

  // Tab 2: Interactive Bateman PK/PD + Borbely-UMP Bio-Simulator state
  const [simPhenotype, setSimPhenotype] = useState<PhenotypeKey>('slow');
  const [simSleepHours, setSimSleepHours] = useState<number>(6.0);
  const [activePreset, setActivePreset] = useState<'classic' | 'microdose' | 'gum' | 'preworkout' | 'custom'>('microdose');
  const [doses, setDoses] = useState<DoseEvent[]>(() =>
    PRESETS.microdose.map((d, i) => ({ ...d, id: `init-${i}` }))
  );
  const [newDoseTime, setNewDoseTime] = useState<number>(13.0);
  const [newDoseMg, setNewDoseMg] = useState<number>(35);
  const [newDoseFormat, setNewDoseFormat] = useState<DoseFormat>('spray');
  const [hoverPkIdx, setHoverPkIdx] = useState<number | null>(null);

  // Tab 3: 2D Bayesian filter phenotype & hover state
  const [bayesTarget, setBayesTarget] = useState<'slow' | 'fast'>('slow');
  const [hoverBayesDay, setHoverBayesDay] = useState<number | null>(null);

  // Tab 4: 4-Stage architecture inspector
  const [activeArchStage, setActiveArchStage] = useState<number>(0);

  // Tab 5: Rust Safety Gate Tester & Compliance Filter
  const [gateAge, setGateAge] = useState<number>(32);
  const [gateIntake, setGateIntake] = useState<number>(220);
  const [gateCondition, setGateCondition] = useState<'none' | 'pregnant' | 'fluvoxamine' | 'liver'>('none');
  const [complianceFilter, setComplianceFilter] = useState<'all' | 'device' | 'stores' | 'privacy'>('all');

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

  // Run 20-hour Bateman + Borbely-UMP simulation (06:00 -> 02:00 next day, 15-min steps)
  const simResult = useMemo(() => {
    const pheno = PHENOTYPES[simPhenotype];
    const points: { t: number; label: string; mg: number; cp: number; alertness: number }[] = [];

    let peakMg = 0;
    let workdaySteps = 0;
    let optimalSteps = 0;
    let jitterSteps = 0;

    for (let t = 6.0; t <= 26.001; t += 0.25) {
      const mg = computeBatemanLoad(t, doses, pheno.thalf);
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

    const bedMg = computeBatemanLoad(23.0, doses, pheno.thalf);
    const optimalPct = workdaySteps > 0 ? (optimalSteps / workdaySteps) * 100 : 0;
    const jitterPct = workdaySteps > 0 ? (jitterSteps / workdaySteps) * 100 : 0;
    const totalMg = doses.reduce((sum, d) => sum + d.mg, 0);
    const lateBolus = doses.some((d) => d.time >= 20.0 || (d.time >= 17.0 && d.mg >= 150));

    return { pheno, points, peakMg, bedMg, optimalPct, jitterPct, totalMg, lateBolus };
  }, [simPhenotype, simSleepHours, doses]);

  const safetyGateEvaluation = useMemo(() => {
    if (gateAge < 18) {
      return {
        tone: 'stop' as const,
        heading: 'Gate 1 Triggered — Minor Age Lock (<18 Years)',
        detail:
          'Automated caffeine recommendations are disabled for users under 18, aligning with AAP/FDA pediatric cautions and England’s planned April 6, 2027 ban on selling high-caffeine (>150 mg/L) drinks to under-16s.',
      };
    }
    if (gateCondition === 'fluvoxamine' || gateCondition === 'liver') {
      return {
        tone: 'stop' as const,
        heading: 'Gate 2 Triggered — Clinical Contraindication Hard Stop',
        detail:
          'Potent CYP1A2 inhibitors (fluvoxamine extends t½ to 31–56 h; clearance drops 80–91%) and chronic hepatic impairment (cirrhosis t½ 8–14 h) switch the account to passive manual tracking only with a mandatory clinician-consultation notice.',
      };
    }
    if (gateCondition === 'pregnant') {
      if (gateIntake > 200) {
        return {
          tone: 'stop' as const,
          heading: 'Gate 3 Triggered — Pregnancy / Lactation Ceiling (200 mg/day)',
          detail: `Planned intake (${gateIntake} mg) exceeds the EFSA/WHO 200 mg/day maternal safety limit. Prior half-life shifts to 12–16 h and automated recommendations are capped at ≤200 mg/24h.`,
        };
      }
      return {
        tone: 'caution' as const,
        heading: 'Pregnancy / Lactation Mode Active (≤200 mg/day Lock)',
        detail: `Daily ceiling locked at 200 mg/day (current planned: ${gateIntake} mg) with prolonged 3rd-trimester clearance prior (t½ up to 16 h).`,
      };
    }
    if (gateIntake > 400) {
      return {
        tone: 'stop' as const,
        heading: 'Gate 4 Triggered — FDA / EFSA 400 mg Rolling 24h Ceiling',
        detail: `Planned intake (${gateIntake} mg) exceeds the 400 mg rolling 24-hour adult ceiling (and 200 mg single-dose cap). Optimizer blocks further microdose prompts${
          gateIntake >= 600 ? ' and raises a high-intake cardiovascular/anxiety warning.' : '.'
        }`,
      };
    }
    return {
      tone: 'pass' as const,
      heading: 'All 4 Non-Overridable Rust Safety Gates Passed',
      detail: `Adult profile (${gateAge} yrs), no CYP1A2 inhibitor or hepatic contraindications, and ${gateIntake} mg rolling 24h intake within the 400 mg FDA/EFSA benchmark. Sleep-constrained microdose optimizer active.`,
    };
  }, [gateAge, gateIntake, gateCondition]);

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
            'Slow Metabolizer Convergence (True t½ = 7.2 h): Fusing overnight HRV, RHR, and the 2-tap daytime persistence ratio shifts a neutral 5.0 h prior to 6.50 h by Day 3 (posterior SD ±0.59 h vs. ±0.96 h HRV-only) despite 20% unlogged alcohol/stress confounder nights.',
        }
      : {
          multi: BAYES_FAST_MULTI,
          hrv: BAYES_FAST_HRV,
          trueVal: 3.2,
          takeaway:
            'Fast Metabolizer Convergence (True t½ = 3.2 h): The daytime persistence ratio (~1h vs. ~4.5h post-Dose 1) cancels out receptor sensitivity β_sens, identifying rapid clearance by Day 3–4 so the optimizer safely extends afternoon focus windows.',
        };
  }, [bayesTarget]);

  const sleepDebtTag =
    simSleepHours <= 5.5 ? 'Severe Sleep Debt' : simSleepHours <= 6.5 ? 'Moderate Debt' : 'Well-Rested';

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
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-['JetBrains_Mono'] text-[#ffb59e]">
              <span>Closed-Loop Circadian Bio-Control</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#8d90a5]">Rust Core + Wearable Telemetry + Hybrid AI</span>
            </div>
            <h1 className="font-['Space_Grotesk'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#e5e1e4] tracking-tight">
              Scientific &amp; Technical Architecture Explorer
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
          Hummingbird Fuel operates as a closed-loop circadian bio-control system pairing native iOS 27 and Android 16 clients with a shared Rust pharmacokinetic and 2D Bayesian engine (Mozilla UniFFI), isolating deterministic dosing math from on-device multimodal AI capture.
        </p>

        {/* Module Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#121318] border border-[#282a36] overflow-x-auto scrollbar-none">
          {[
            { id: 'overview', label: '01. Scientific Foundations' },
            { id: 'algorithm', label: '02. PK/PD Bio-Simulator' },
            { id: 'ingestion', label: '03. Wearables & Bayesian AI' },
            { id: 'delivery', label: '04. Stack, Hybrid AI & Spray' },
            { id: 'regulatory', label: '05. 2026 Compliance & Gates' },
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

      {/* ==================== TAB 1: SCIENTIFIC FOUNDATIONS & EVIDENCE CALIBRATION ==================== */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* 4-Column Quantitative Engineering Guardrail Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36]">
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Target Bedtime Residual</div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-2xl font-bold text-[#00f0ff] mt-1.5">
                &le;50 <span className="text-xs font-normal text-[#8d90a5]">mg (&le;35 slow)</span>
              </div>
              <p className="font-['Manrope'] text-xs text-[#e4beb3]/75 mt-2 leading-relaxed">
                Hard nocturnal clearance ceiling protecting slow-wave delta sleep architecture.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36]">
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Jitter / Sympathetic Ceiling</div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-2xl font-bold text-[#ff5a1f] mt-1.5">
                &le;180 <span className="text-xs font-normal text-[#8d90a5]">mg (~3.8 mg/L)</span>
              </div>
              <p className="font-['Manrope'] text-xs text-[#e4beb3]/75 mt-2 leading-relaxed">
                Stays well below the 7–17 mg/L plasma band linked to tremor and pressor spikes.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36]">
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Slow-Metabolizer Microdose Gain</div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-2xl font-bold text-[#ffb77f] mt-1.5">
                -56% <span className="text-xs font-normal text-[#8d90a5]">bed load</span>
              </div>
              <p className="font-['Manrope'] text-xs text-[#e4beb3]/75 mt-2 leading-relaxed">
                5&times;35 mg (175 mg) cuts 23:00 residue from 127.3 mg to 55.8 mg with 88.2% optimal coverage.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36]">
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Target Intake Capture Latency</div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-2xl font-bold text-[#e5e1e4] mt-1.5">
                &lt;2s <span className="text-xs font-normal text-[#8d90a5]">/ &lt;10s AI</span>
              </div>
              <p className="font-['Manrope'] text-xs text-[#e4beb3]/75 mt-2 leading-relaxed">
                1-tap Watch/Live Activity confirm (&lt;2s) and on-device multimodal photo/voice (&lt;10s).
              </p>
            </div>
          </div>

          {/* Evidence Calibration Inspector + Sub-10s Logging Human-Factors Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 p-6 rounded-xl bg-[#121318] border border-[#282a36] flex flex-col justify-between space-y-5">
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Four Peer-Reviewed Scientific &amp; Engineering Calibrations
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                  Select each clinical and human-factors finding to inspect how Hummingbird Fuel aligns physiology, timing, and software design with 2024–2026 evidence.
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
                <div className="text-[11px] font-['JetBrains_Mono'] text-[#ffb59e]">
                  {EVIDENCE_CALIBRATIONS[selectedCalibration].domain}
                </div>
                <h3 className="font-['Space_Grotesk'] text-base sm:text-lg font-bold text-[#e5e1e4]">
                  {EVIDENCE_CALIBRATIONS[selectedCalibration].title}
                </h3>
                <p className="font-['Manrope'] text-xs sm:text-sm text-[#e4beb3]/80 leading-relaxed">
                  <strong className="text-[#e5e1e4]">Empirical Evidence: </strong>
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
                  Logging Latency vs. 30-Day Adherence
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1 leading-relaxed">
                  Nutrola Jan 2026 observational cohort (n = 12,400): each +1 minute of manual entry correlated with an ~8 percentage-point drop in 30-day retention.
                </p>
              </div>

              {/* Crisp SVG Bar Chart */}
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
                <strong className="text-[#ffb77f]">Human-Factors Rule:</strong> Because circadian microdosing records multiple daily intake events, sub-2s wrist/Live Activity confirms and sub-10s on-device multimodal AI are core telemetry accuracy infrastructure.
              </div>
            </div>
          </div>

          {/* 5 Constrained Microdose Optimization Guardrails */}
          <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Five Hard Optimization Guardrails (Sleep-Constrained UMP Solver)
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5]">
                  Extends the U.S. Army Unified Model of Performance (UMP / 2B-Alert, which boosted alertness 36–94% without guarding sleep) with strict circadian and toxicological boundaries.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectTab('algorithm')}
                className="px-3.5 py-2 rounded-lg bg-[#1c1b1d] border border-[#ff5a1f]/40 hover:bg-[#ff5a1f] text-[#ffb59e] hover:text-[#0e0e10] font-['JetBrains_Mono'] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                Launch Bio-Simulator &rarr;
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#00f0ff] font-bold">01. Bedtime Residual</div>
                <p className="font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  &le;50 mg active body load at bedtime (&le;35 mg for slow/sensitive metabolizers), tightened individually via wearable HRV/TST.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#ffb77f] font-bold">02. Phase-Delay Guard</div>
                <p className="font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  Zero recommended intake within 3h of bed; no boluses &ge;150 mg within 6h (Burke et al., 2015: ~40 min melatonin delay).
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#ff5a1f] font-bold">03. Jitter Ceiling</div>
                <p className="font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  Active body load capped &le;180 mg (~3.8 mg/L in a 70 kg adult) to avoid 7–17 mg/L sympathetic spikes and tremor.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#ffb59e] font-bold">04. Regulatory Caps</div>
                <p className="font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  Single dose &le;200 mg and rolling 24h total &le;400 mg for healthy adults (&le;200 mg/day pregnancy/lactation, FDA/EFSA).
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                <div className="font-['JetBrains_Mono'] text-[#e5e1e4] font-bold">05. Practical Cadence</div>
                <p className="font-['Manrope'] text-[#e4beb3]/80 leading-relaxed">
                  Minimum 60-min spacing, &le;5 microdose events/day (Wyatt et al., 2004 foundation), and &le;3 active push prompts/day.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: LIVE BATEMAN PK/PD & BORBELY-UMP BIO-SIMULATOR ==================== */}
      {activeSubTab === 'algorithm' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Parameter Console */}
            <div className="lg:col-span-4 p-5 rounded-xl bg-[#121318] border border-[#282a36] space-y-5">
              <div>
                <label
                  htmlFor="sim-phenotype"
                  className="block font-['JetBrains_Mono'] text-xs font-bold text-[#ffb59e] mb-2"
                >
                  1. Metabolic Phenotype &amp; CYP1A2 Modifier
                </label>
                <select
                  id="sim-phenotype"
                  value={simPhenotype}
                  onChange={(e) => setSimPhenotype(e.target.value as PhenotypeKey)}
                  className="w-full rounded-lg border border-[#282a36] bg-[#1c1b1d] px-3 py-2.5 text-xs font-['JetBrains_Mono'] text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f] cursor-pointer"
                >
                  <option value="avg">Healthy Non-Smoker (t½ = 5.0 h, Cap ≤400 mg)</option>
                  <option value="slow">Slow CYP1A2 Metabolizer (t½ = 7.5 h, Bed ≤35 mg)</option>
                  <option value="fast">Fast CYP1A2 Metabolizer (t½ = 3.0 h, Cap ≤400 mg)</option>
                  <option value="smoker">Tobacco Smoker (+56% CYP1A2, t½ = 3.2 h)</option>
                  <option value="ocs">Estrogen Oral Contraceptives (t½ = 7.5 h, Cutoff 9h)</option>
                  <option value="pregnant">Pregnancy / Lactation (t½ = 12.0 h, Hard Cap 200 mg)</option>
                  <option value="fluvoxamine">Fluvoxamine / Liver Impairment (t½ = 36 h — HARD STOP)</option>
                </select>
              </div>

              {/* Prior Night Sleep Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="sim-sleep" className="font-['JetBrains_Mono'] text-xs font-bold text-[#ffb59e]">
                    2. Prior Night Sleep (Process S)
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
                      <strong className="text-[#ffb77f]">Wearable Sleep-Debt Rule:</strong> Short sleep ({simSleepHours.toFixed(1)} h) elevates waking Process <em>S(t)</em>. Per Antonio et al. (2024 JISSN), skip the viral 90–120 min delay myth—deploy Dose 1 within 15–30 min of waking so afternoon doses stay clear of bedtime.
                    </>
                  ) : (
                    <>
                      <strong className="text-[#00f0ff]">Wearable Sleep-Debt Rule:</strong> Restorative sleep ({simSleepHours.toFixed(1)} h) keeps waking Process <em>S(t)</em> low. Because UMP pharmacodynamics are multiplicative, a light 45–60 min ramp preserves microdose budget for the mid-afternoon circadian dip.
                    </>
                  )}
                </div>
              </div>

              {/* Strategy Presets */}
              <div className="space-y-2">
                <span className="block font-['JetBrains_Mono'] text-xs font-bold text-[#ffb59e]">
                  3. Dosing Strategy Presets
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    { key: 'classic', label: 'Classic Workday Coffee (200 mg @ 08:00 + 150 mg @ 15:00)' },
                    { key: 'microdose', label: 'Hummingbird Microdoses (5 × 35 mg, 07:30–12:30)' },
                    { key: 'gum', label: 'Buccal Gum Rapid-Onset (3 × 40 mg, kₐ = 3.21 /h)' },
                    { key: 'preworkout', label: 'Late Pre-Workout Risk (100 mg @ 08:00 + 250 mg @ 17:00)' },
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
                    4. Active Dose Schedule (23:00 Bed)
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
                    <option value="gum">Buccal Gum</option>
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
                      No doses scheduled. Add an intake event above or choose a preset.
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
                          aria-label={`Remove ${d.mg} mg dose at ${formatHour(d.time)}`}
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
              {/* Dynamic Safety Alert Banner */}
              {simResult.pheno.hardStop && (
                <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/60 text-rose-200 text-xs sm:text-sm font-['Manrope']">
                  <strong className="font-['JetBrains_Mono'] text-rose-300">
                    HARD PHARMACOLOGICAL SAFETY STOP ({simResult.pheno.label}):{' '}
                  </strong>
                  {simResult.pheno.note}
                </div>
              )}
              {!simResult.pheno.hardStop && simResult.totalMg > simResult.pheno.dailyCap && (
                <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/60 text-rose-200 text-xs sm:text-sm font-['Manrope']">
                  <strong className="font-['JetBrains_Mono'] text-rose-300">
                    DAILY REGULATORY CEILING EXCEEDED ({simResult.totalMg} mg &gt; {simResult.pheno.dailyCap} mg):{' '}
                  </strong>
                  Scheduled intake exceeds the {simResult.pheno.dailyCap} mg/24h{' '}
                  {simPhenotype === 'pregnant' ? 'EFSA/WHO maternal' : 'FDA/EFSA adult'} cap. Reduce dose size or frequency.
                </div>
              )}
              {!simResult.pheno.hardStop &&
                simResult.totalMg <= simResult.pheno.dailyCap &&
                simResult.lateBolus && (
                  <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/50 text-amber-200 text-xs sm:text-sm font-['Manrope']">
                    <strong className="font-['JetBrains_Mono'] text-[#ffb77f]">
                      CIRCADIAN PHASE-DELAY &amp; WORKOUT GUARDRAIL:{' '}
                    </strong>
                    Boluses &ge;150 mg within 6h of bed or any intake within 3h of bedtime shift endogenous melatonin ~40 min later (Burke et al., 2015). Switch late sessions to caffeine-free carbohydrate/hydration prompts.
                  </div>
                )}

              {/* 4-Column Tabular KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-xl bg-[#121318] border border-[#282a36]">
                  <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">23:00 Bedtime Load</div>
                  <div
                    className={`font-['JetBrains_Mono'] tabular-nums text-xl font-bold mt-1 ${
                      simResult.bedMg <= simResult.pheno.bedCap
                        ? 'text-[#00f0ff]'
                        : simResult.bedMg <= simResult.pheno.bedCap + 22
                        ? 'text-[#ffb77f]'
                        : 'text-rose-400'
                    }`}
                  >
                    {simResult.bedMg.toFixed(1)} mg
                  </div>
                  <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] mt-0.5">
                    {simResult.bedMg <= simResult.pheno.bedCap
                      ? `Pass (≤${simResult.pheno.bedCap} mg)`
                      : simResult.bedMg <= simResult.pheno.bedCap + 22
                      ? `Near Ceiling (≤${simResult.pheno.bedCap} mg)`
                      : `Sleep Risk (>${simResult.pheno.bedCap} mg)`}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#121318] border border-[#282a36]">
                  <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Optimal Zone (08–18h)</div>
                  <div className="font-['JetBrains_Mono'] tabular-nums text-xl font-bold text-[#e5e1e4] mt-1">
                    {simResult.optimalPct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] font-['Manrope'] text-[#8d90a5] mt-0.5">Alertness &ge;74% &amp; &le;180 mg</div>
                </div>

                <div className="p-4 rounded-xl bg-[#121318] border border-[#282a36]">
                  <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Jitter Zone (&gt;180 mg)</div>
                  <div
                    className={`font-['JetBrains_Mono'] tabular-nums text-xl font-bold mt-1 ${
                      simResult.jitterPct > 0 ? 'text-rose-400' : 'text-[#e5e1e4]'
                    }`}
                  >
                    {simResult.jitterPct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] font-['JetBrains_Mono'] tabular-nums text-[#8d90a5] mt-0.5">
                    Peak: {Math.round(simResult.peakMg)} mg
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#121318] border border-[#282a36]">
                  <div className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">Rolling 24h Intake</div>
                  <div
                    className={`font-['JetBrains_Mono'] tabular-nums text-xl font-bold mt-1 ${
                      simResult.totalMg > simResult.pheno.dailyCap ? 'text-rose-400' : 'text-[#e5e1e4]'
                    }`}
                  >
                    {simResult.totalMg} mg
                  </div>
                  <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] mt-0.5">
                    Cap: {simResult.pheno.dailyCap} mg/24h
                  </div>
                </div>
              </div>

              {/* Dual-Axis Interactive SVG Trajectory Viewport */}
              <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#e5e1e4]">
                      20-Hour Bateman Active Caffeine Load &amp; Borbély–UMP Alertness
                    </h3>
                    <p className="font-['Manrope'] text-xs text-[#8d90a5]">
                      Hover across the timeline to inspect circulating body mass A(t), estimated plasma Cp(t) (Vd = 46.9 L), and alertness score.
                    </p>
                  </div>
                  {hoverPkIdx !== null && simResult.points[hoverPkIdx] && (
                    <div className="px-3 py-1.5 rounded-lg bg-[#1c1b1d] border border-[#ff5a1f]/40 font-['JetBrains_Mono'] tabular-nums text-[11px] text-[#e5e1e4] whitespace-nowrap">
                      {simResult.points[hoverPkIdx].label} ·{' '}
                      <span className="text-[#ff5a1f] font-bold">
                        {simResult.points[hoverPkIdx].mg.toFixed(1)} mg
                      </span>{' '}
                      ({simResult.points[hoverPkIdx].cp.toFixed(2)} mg/L) ·{' '}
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

                    {/* Horizontal Gridlines & Left/Right Axis Labels */}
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

                    {/* 180 mg Jitter Ceiling */}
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
                      180 mg Jitter Ceiling
                    </text>

                    {/* Personal Bedtime Residual Ceiling */}
                    <line
                      x1={pkPad.left}
                      y1={pkYMg(simResult.pheno.bedCap)}
                      x2={pkW - pkPad.right}
                      y2={pkYMg(simResult.pheno.bedCap)}
                      stroke="#ffb77f"
                      strokeWidth="1.25"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={pkW - pkPad.right - 6}
                      y={pkYMg(simResult.pheno.bedCap) - 4}
                      textAnchor="end"
                      fill="#ffb77f"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      Bedtime Cap ({simResult.pheno.bedCap} mg)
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

                    {/* Area + Curve for Active Caffeine Load (mg) */}
                    <path d={pkMgArea} fill="url(#pkAreaGrad)" />
                    <path d={pkMgPath} fill="none" stroke="#ff5a1f" strokeWidth="2.5" />

                    {/* Curve for Predicted Alertness (%) */}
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
                      Active Caffeine A(t) [mg]
                    </span>
                    <span className="flex items-center gap-2 text-[#00f0ff]">
                      <span className="w-3.5 h-0.5 border-t-2 border-dashed border-[#00f0ff] inline-block" />
                      Borbély–UMP Alertness [%]
                    </span>
                    <span className="flex items-center gap-2 text-rose-400">
                      <span className="w-3.5 h-0.5 border-t border-dashed border-rose-400 inline-block" />
                      Jitter Ceiling (180 mg)
                    </span>
                    <span className="flex items-center gap-2 text-[#ffb77f]">
                      <span className="w-3.5 h-0.5 border-t border-dashed border-[#ffb77f] inline-block" />
                      Bedtime Ceiling ({simResult.pheno.bedCap} mg)
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#1c1b1d] border border-[#282a36] text-xs font-['Manrope'] text-[#e4beb3]/85 leading-relaxed">
                  <strong className="text-[#e5e1e4]">
                    Active Profile ({simResult.pheno.label}, t½ = {simResult.pheno.thalf.toFixed(1)} h):{' '}
                  </strong>
                  {simResult.pheno.note} At 23:00 target bedtime, active caffeine is{' '}
                  <strong className="font-['JetBrains_Mono'] text-[#ffb77f]">{simResult.bedMg.toFixed(1)} mg</strong>{' '}
                  (~{(simResult.bedMg / 46.9).toFixed(2)} mg/L plasma concentration in a 70 kg adult).
                </div>
              </div>
            </div>
          </div>

          {/* Biomathematical Formulation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36] space-y-2">
              <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">
                01. Multi-Dose Bateman PK Superposition
              </div>
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#ff5a1f] bg-[#0e0e10] p-2.5 rounded border border-[#282a36]">
                A(t) = Σ FⱼDⱼ · [kₐ,ⱼ/(kₐ,ⱼ − kₑ)] · (e^(−kₑΔt) − e^(−kₐ,ⱼΔt))
              </div>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
                5-min resolution central compartment mass with Vd ≈ 0.67 L/kg (~46.9 L), kₑ = ln(2)/t½, oral/spray kₐ = 2.06 /h (F ≈ 0.99), and buccal gum kₐ = 3.21 /h (F ≈ 0.72).
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36] space-y-2">
              <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">
                02. Extended Borbély–UMP Alertness
              </div>
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#00f0ff] bg-[#0e0e10] p-2.5 rounded border border-[#282a36]">
                P(t) = [S(t) + κ·C(t)] · g_PD(t), &nbsp; g_PD = 1 / (1 + 0.42·Cp)
              </div>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
                Integrates 7-day rolling sleep history (τᵢ = 18.2 h wake rise, τ_d = 4.2 h sleep decay) with a ~24h circadian oscillator and multiplicative pharmacodynamic relief.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36] space-y-2">
              <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">
                03. Constrained Microdose Solver
              </div>
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#ffb77f] bg-[#0e0e10] p-2.5 rounded border border-[#282a36]">
                min Σ_W w(t)·P(t) &nbsp; s.t. A(t_bed) ≤ 50/35 mg, A(t) ≤ 180 mg
              </div>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
                Grounded in Wyatt et al. (2004; 0.3 mg/kg/h ≈ 21 mg/h) over 10–40 mg metered slots with ≥60 min spacing, ≤5 events/day, and Burke 2015 melatonin phase protection.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: WEARABLES, PSG BLIND SPOT & 2D BAYESIAN FILTER ==================== */}
      {activeSubTab === 'ingestion' && (
        <div className="space-y-6">
          {/* Bayesian Convergence + PSG Blind Spot Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* 28-Day 2D Bayesian Grid Filter Chart */}
            <div className="lg:col-span-7 p-6 rounded-xl bg-[#121318] border border-[#282a36] flex flex-col justify-between space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                    28-Day 2D Bayesian Half-Life Convergence Filter
                  </h2>
                  <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                    Heavy-tailed Student-t (&nu; = 3) likelihood over (t½, &beta;<sub>sens</sub>) resists 20% unlogged confounder nights (alcohol, stress, illness).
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
                    Slow (7.2 h)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBayesTarget('fast')}
                    className={`px-3 py-1.5 rounded-md font-['JetBrains_Mono'] text-xs cursor-pointer transition-colors whitespace-nowrap ${
                      bayesTarget === 'fast' ? 'bg-[#00f0ff] text-[#0e0e10] font-bold' : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                    }`}
                  >
                    Fast (3.2 h)
                  </button>
                </div>
              </div>

              <div className="w-full bg-[#0e0e10] rounded-xl border border-[#282a36] p-3">
                <div className="flex items-center justify-between mb-1 px-1 text-[11px] font-['JetBrains_Mono']">
                  <span className="text-[#8d90a5]">Posterior Estimated t½ (Hours)</span>
                  {hoverBayesDay !== null && (
                    <span className="tabular-nums text-[#e5e1e4]">
                      Day {hoverBayesDay}:{' '}
                      <span className="text-[#00f0ff] font-bold">
                        {bayesSeries.multi[hoverBayesDay].toFixed(2)} h
                      </span>{' '}
                      (Multi-Modal) ·{' '}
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

                  {/* Static 5.0h Prior */}
                  <line
                    x1={bPad.left}
                    y1={bY(5.0)}
                    x2={bW - bPad.right}
                    y2={bY(5.0)}
                    stroke="#8d90a5"
                    strokeWidth="1.25"
                    strokeDasharray="3 4"
                  />

                  {/* True Phenotype Target Line */}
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

                  {/* HRV-Only Curve */}
                  <path d={bHrvPath} fill="none" stroke="#ffb77f" strokeWidth="2" strokeDasharray="5 4" />

                  {/* Multi-Modal Student-t Curve */}
                  <path d={bMultiPath} fill="none" stroke="#00f0ff" strokeWidth="2.5" />

                  {/* Day 3 Callout Marker */}
                  <circle cx={bX(3)} cy={bY(bayesSeries.multi[3])} r="4" fill="#00f0ff" stroke="#0e0e10" strokeWidth="1.5" />

                  {/* Hover Crosshair */}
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

                  {/* X-Axis Day Labels */}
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
                    Multi-Modal Student-t (HRV + RHR + Day Ratio)
                  </span>
                  <span className="flex items-center gap-1.5 text-[#ffb77f]">
                    <span className="w-3 h-0.5 border-t-2 border-dashed border-[#ffb77f] inline-block" />
                    HRV-Only Update
                  </span>
                  <span className="flex items-center gap-1.5 text-[#8d90a5]">
                    <span className="w-3 h-0.5 border-t border-dashed border-[#8d90a5] inline-block" />
                    Static 5.0 h Prior
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#1c1b1d] border border-[#282a36] text-xs font-['Manrope'] text-[#e4beb3]/85 leading-relaxed">
                {bayesSeries.takeaway}
              </div>
            </div>

            {/* Gardiner 2025 PSG Perception Blind Spot & Wearable Accuracy Ceilings */}
            <div className="lg:col-span-5 p-6 rounded-xl bg-[#121318] border border-[#282a36] flex flex-col justify-between space-y-4">
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  PSG Perception Blind Spot (Gardiner et al., 2025)
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1 leading-relaxed">
                  Randomized double-blind <em>SLEEP</em> RCT (n = 23 males): 100 mg up to 4h pre-bed showed no disruption (p &gt; 0.05), whereas 400 mg cut deep sleep and delayed onset at 12h &amp; 8h pre-bed while subjects perceived almost zero decline until 4h (-34.0%, p = 0.006).
                </p>
              </div>

              {/* Objective vs Subjective Bar Comparison */}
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

              <div className="space-y-2 text-[11px] font-['Manrope'] text-[#e4beb3]/80">
                <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36]">
                  <strong className="text-[#ffb77f]">Gardiner et al. (2023 Meta-Analysis, 24 studies):</strong> Caffeine cuts TST -45.3 min, sleep efficiency -7.0%, deep sleep N3/N4 -11.4 min, SOL +9.1 min, WASO +11.8 min (population cutoffs: 8.8h for 107 mg coffee; 13.2h for 217.5 mg pre-workout).
                </div>
                <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36]">
                  <strong className="text-[#00f0ff]">Wearable PSG Limits (Schyvens 2025 / Robbins 2024):</strong> 91.7–96.3% sleep sensitivity, 29–52% wake specificity, 4-stage &kappa; = 0.65 (Oura Gen 3) / &kappa; = 0.60 (Apple Watch S8, -43 min deep bias; Fitbit Sense 2 -15 min), clinic &kappa; = 0.30–0.42. Weight within-user TST, timing, RHR, and HRV z-scores over single-night stage splits.
                </div>
              </div>
            </div>
          </div>

          {/* CYP1A2 Informed Bayesian Priors Table */}
          <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
            <div>
              <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                Physiological &amp; Pharmacological Modifiers (Informed Bayesian Priors)
              </h2>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                Hepatic CYP1A2 drives 95% of caffeine clearance across a 5–6&times; inter-individual range (89% genetic AUC variance via CYP1A2 rs762551, ADORA2A rs5751876, ADA rs73598374). Sub-45s onboarding configures these priors and triggers mandatory safety stops.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#282a36] font-['JetBrains_Mono'] text-[#8d90a5] bg-[#0e0e10]">
                    <th className="py-3 px-3 font-semibold">Modifier</th>
                    <th className="py-3 px-3 font-semibold">Mechanism</th>
                    <th className="py-3 px-3 font-semibold">Quantified PK Effect</th>
                    <th className="py-3 px-3 font-semibold">Engine Initialization &amp; Guardrail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#282a36]/70 font-['Manrope']">
                  {CYP1A2_PRIORS.map((row) => (
                    <tr key={row.modifier} className="hover:bg-[#1c1b1d]/60 transition-colors">
                      <td className="py-3 px-3 font-semibold text-[#e5e1e4] whitespace-nowrap">{row.modifier}</td>
                      <td className="py-3 px-3 text-[#8d90a5]">{row.mechanism}</td>
                      <td className="py-3 px-3 font-['JetBrains_Mono'] text-[11px] text-[#e4beb3]">{row.effect}</td>
                      <td
                        className={`py-3 px-3 font-semibold ${
                          row.severity === 'stop'
                            ? 'text-rose-400'
                            : row.severity === 'caution'
                            ? 'text-[#ffb77f]'
                            : 'text-[#00f0ff]'
                        }`}
                      >
                        {row.guardrail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* December 2026 Wearable Telemetry & HRV Normalization Matrix */}
          <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
            <div>
              <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                December 2026 Wearable Telemetry &amp; HRV Normalization Matrix
              </h2>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                Mandatory normalization invariant: never merge SDNN and RMSSD across brands. Tag every sample with{' '}
                <code className="font-['JetBrains_Mono'] text-[#ffb59e]">(source_device, hrv_metric_type)</code> and compute rolling 21-day within-device, within-metric z-scores.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {WEARABLES_MATRIX.map((w) => (
                <div
                  key={w.name}
                  className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36] flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">{w.name}</div>
                    <div className="font-['JetBrains_Mono'] text-[11px] text-[#00f0ff]">{w.path}</div>
                    <p className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed">
                      <strong className="text-[#e5e1e4]">Biometrics:</strong> {w.metrics}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#121318] border border-[#282a36] text-[11px] font-['Manrope'] text-[#8d90a5] leading-relaxed">
                    <strong className="text-[#ffb77f]">2026 Engineering Requirement:</strong> {w.gotcha}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: 4-STAGE ARCHITECTURE, HYBRID AI & PHYSICAL DELIVERY ==================== */}
      {activeSubTab === 'delivery' && (
        <div className="space-y-6">
          {/* Interactive 4-Stage Closed-Loop Architecture Inspector */}
          <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-5">
            <div>
              <h2 className="font-['Space_Grotesk'] text-lg sm:text-xl font-bold text-[#e5e1e4]">
                Four-Stage Closed-Loop System &amp; Three-Tier Hybrid AI Stack
              </h2>
              <p className="font-['Manrope'] text-xs sm:text-sm text-[#8d90a5] mt-1">
                Native SwiftUI (iOS 27 / watchOS 27) and Kotlin Jetpack Compose (Android 16 API 36) backed by a single shared Rust core via Mozilla UniFFI—strictly isolating deterministic pharmacology from LLM multimodal logging and coaching.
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
                    className={`font-['JetBrains_Mono'] text-[11px] font-bold ${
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

            <div className="p-5 rounded-xl bg-[#1c1b1d] border border-[#282a36] space-y-3">
              <h3 className="font-['Space_Grotesk'] text-base sm:text-lg font-bold text-[#e5e1e4]">
                {ARCH_STAGES[activeArchStage].title}
              </h3>
              <p className="font-['Manrope'] text-xs sm:text-sm text-[#e4beb3]/85 leading-relaxed">
                {ARCH_STAGES[activeArchStage].summary}
              </p>
              <ul className="space-y-2 pt-2 border-t border-[#282a36] text-xs sm:text-sm font-['Manrope'] text-[#e4beb3]/85">
                {ARCH_STAGES[activeArchStage].bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="font-['JetBrains_Mono'] text-[#00f0ff] font-bold shrink-0">0{i + 1}.</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4-Tier Sub-10s Logging & Physical Microdose Formulation Spec */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Physical Delivery & Formulation Safety */}
            <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
              <div>
                <div className="font-['JetBrains_Mono'] text-[11px] text-[#ffb59e]">
                  Pharmacokinetic &amp; Formulation Engineering
                </div>
                <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mt-0.5">
                  Metered Microdose Spray vs. Buccal Gum Kinetics
                </h3>
              </div>

              <div className="space-y-3 text-xs font-['Manrope'] text-[#e4beb3]/85">
                <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                  <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[#ffb77f] font-bold">
                    <span>Metered Oral Spray (10 mg / actuation)</span>
                    <span>kₐ = 2.06 /h · F ≈ 0.99</span>
                  </div>
                  <p className="text-[#8d90a5] leading-relaxed">
                    Per McCarthy et al. (Feb 2025, n = 14, 60 mg), liquid sprays match swallowed beverages in blood Tmax (~90 min, p = 0.06). Their true engineering edge is exact 10 mg volumetric fractionation (eliminating café coffee’s 8–9&times; caffeine variance), zero liquid bloat, and zero calories.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                  <div className="flex items-center justify-between font-['JetBrains_Mono'] text-[#00f0ff] font-bold">
                    <span>Buccal Chewing Gum (20–40 mg, ≥5m chew)</span>
                    <span>kₐ = 3.21 /h · F ≈ 0.72</span>
                  </div>
                  <p className="text-[#8d90a5] leading-relaxed">
                    Sustained 5-minute mastication releases ~85% of caffeine (96% by 10 min) across the buccal mucosa, yielding biphasic plasma peaks near ~10 min and ~45 min in 9/14 participants when rapid onset is required.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#ff5a1f]/40 space-y-1.5">
                  <div className="font-['JetBrains_Mono'] text-[#ff5a1f] font-bold">
                    Toxicology &amp; DSHEA Hardware Safety Spec
                  </div>
                  <p className="text-[#e4beb3]/85 leading-relaxed">
                    Clinical toxicity begins near 1 g, hospitalization at 2 g, and lethality at 3–5+ g. Aligned with FDA’s 2018 Highly Concentrated Caffeine Guidance (FD&amp;C Act &sect; 342(f)(1)(A)), the pocket spray specifies a sealed, non-refillable 10 mg metered actuator, a hard <strong>500 mg maximum total bottle payload (50 sprays)</strong>, opaque child-resistant packaging, and DSHEA 21 CFR &sect; 101.36 Supplement Facts labeling.
                  </p>
                </div>
              </div>
            </div>

            {/* 4-Tier Sub-10s Logging & OS Surface Budgets */}
            <div className="p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
              <div>
                <div className="font-['JetBrains_Mono'] text-[11px] text-[#00f0ff]">
                  Glanceable Capture &amp; OS Budget Engineering
                </div>
                <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mt-0.5">
                  Four-Tier Sub-10s Logging &amp; Watch/Widget Constraints
                </h3>
              </div>

              <div className="space-y-2.5 text-xs font-['Manrope']">
                <div className="p-3.5 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
                  <div className="flex justify-between font-['JetBrains_Mono'] font-bold text-[#00f0ff]">
                    <span>Tier A — 1-Tap Preset &amp; Microdose Confirm</span>
                    <span>&lt;2 sec</span>
                  </div>
                  <p className="text-[#8d90a5] mt-1">
                    Interactive iOS/Android widgets, Apple Watch / Wear OS complications, and Lock Screen Live Activity buttons (&ldquo;+1 Spray 10 mg&rdquo;, &ldquo;+40 mg Microdose&rdquo;).
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
                  <div className="flex justify-between font-['JetBrains_Mono'] font-bold text-[#ffb77f]">
                    <span>Tier B — On-Device Barcode &amp; Label Scan</span>
                    <span>&lt;5 sec</span>
                  </div>
                  <p className="text-[#8d90a5] mt-1">
                    Apple Vision BarcodeReaderTool / OCRTool or Android ML Kit against Open Food Facts, USDA FoodData Central, and 2,500+ beverages—with a 1-tap café brew selector propagating &plusmn;20% dose variance into the Bayesian filter.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
                  <div className="flex justify-between font-['JetBrains_Mono'] font-bold text-[#ff5a1f]">
                    <span>Tier C — Multimodal Photo &amp; Voice Capture</span>
                    <span>&lt;10 sec</span>
                  </div>
                  <p className="text-[#8d90a5] mt-1">
                    Hold-to-speak or snap a cup/can photo; Tier-1 on-device AI extracts typed{' '}
                    <code className="font-['JetBrains_Mono'] text-[#e5e1e4]">{'{source, mg, CI, format}'}</code> for single-tap confirmation.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
                  <div className="flex justify-between font-['JetBrains_Mono'] font-bold text-[#e5e1e4]">
                    <span>Tier D — Passive NFC / Low-Power BLE Cap</span>
                    <span>Zero-Tap (v2)</span>
                  </div>
                  <p className="text-[#8d90a5] mt-1">
                    Passive NFC bottle tap invoking iOS App Intents / Android NFC to log 10–20 mg automatically, or low-power BLE actuation counting.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: 2026 COMPLIANCE MATRIX & RUST SAFETY GATE TESTER ==================== */}
      {activeSubTab === 'regulatory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Pharmacological Safety Gate Tester */}
          <div className="lg:col-span-5 p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-5">
            <div>
              <div className="font-['JetBrains_Mono'] text-[11px] text-[#ff5a1f] font-bold">
                Non-Overridable hbf-core Guardrails
              </div>
              <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mt-0.5">
                Interactive Pharmacological Safety Gate Tester
              </h2>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-1">
                Test how the shared Rust engine evaluates hard clinical and regulatory locks before permitting any automated recommendation.
              </p>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="gate-age" className="block font-['JetBrains_Mono'] text-[#ffb59e] mb-1.5">
                    User Age (Years)
                  </label>
                  <input
                    id="gate-age"
                    type="number"
                    min={12}
                    max={90}
                    value={gateAge}
                    onChange={(e) => setGateAge(parseInt(e.target.value || '18', 10))}
                    className="w-full rounded-lg border border-[#282a36] bg-[#1c1b1d] px-3 py-2 font-['JetBrains_Mono'] tabular-nums text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f]"
                  />
                </div>
                <div>
                  <label htmlFor="gate-intake" className="block font-['JetBrains_Mono'] text-[#ffb59e] mb-1.5">
                    Planned 24h Total (mg)
                  </label>
                  <input
                    id="gate-intake"
                    type="number"
                    min={0}
                    max={800}
                    step={25}
                    value={gateIntake}
                    onChange={(e) => setGateIntake(parseInt(e.target.value || '0', 10))}
                    className="w-full rounded-lg border border-[#282a36] bg-[#1c1b1d] px-3 py-2 font-['JetBrains_Mono'] tabular-nums text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="gate-condition" className="block font-['JetBrains_Mono'] text-[#ffb59e] mb-1.5">
                  Clinical / Medication Screening
                </label>
                <select
                  id="gate-condition"
                  value={gateCondition}
                  onChange={(e) =>
                    setGateCondition(e.target.value as 'none' | 'pregnant' | 'fluvoxamine' | 'liver')
                  }
                  className="w-full rounded-lg border border-[#282a36] bg-[#1c1b1d] px-3 py-2.5 font-['Manrope'] text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f] cursor-pointer"
                >
                  <option value="none">None — Healthy Adult</option>
                  <option value="pregnant">Pregnancy or Breastfeeding (EFSA/WHO 200 mg/day cap)</option>
                  <option value="fluvoxamine">
                    Taking Fluvoxamine / Fluoroquinolones / Mexiletine (CYP1A2 Inhibitor)
                  </option>
                  <option value="liver">Chronic Hepatic Impairment / Cirrhosis</option>
                </select>
              </div>
            </div>

            <div
              className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1.5 ${
                safetyGateEvaluation.tone === 'stop'
                  ? 'bg-rose-950/40 border-rose-500/50 text-rose-200'
                  : safetyGateEvaluation.tone === 'caution'
                  ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                  : 'bg-[#00f0ff]/10 border-[#00f0ff]/40 text-[#e5e1e4]'
              }`}
            >
              <div className="font-['JetBrains_Mono'] font-bold">{safetyGateEvaluation.heading}</div>
              <p className="font-['Manrope'] opacity-90">{safetyGateEvaluation.detail}</p>
            </div>
          </div>

          {/* 2026 Regulatory, Privacy & App Store Compliance Matrix */}
          <div className="lg:col-span-7 p-6 rounded-xl bg-[#121318] border border-[#282a36] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  2026 Regulatory, Privacy &amp; Platform Compliance Matrix
                </h2>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] mt-0.5">
                  Mandatory engineering and disclosure controls across FDA, EU, FTC, Apple App Store, and Google Play.
                </p>
              </div>

              <div className="inline-flex rounded-lg bg-[#1c1b1d] p-1 border border-[#282a36] overflow-x-auto shrink-0">
                {[
                  { id: 'all', label: 'All (6)' },
                  { id: 'device', label: 'FDA / EU' },
                  { id: 'stores', label: 'App Stores' },
                  { id: 'privacy', label: 'Privacy' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setComplianceFilter(f.id as 'all' | 'device' | 'stores' | 'privacy')}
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
                <div key={item.regime} className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36] space-y-1.5">
                  <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">{item.regime}</div>
                  <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
                    <strong className="text-[#ffb77f]">2026 Trigger: </strong>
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

      {/* Quiet General Wellness Scope Note + Optional Action Bar */}
      <div className="p-5 rounded-xl bg-[#121318] border border-[#282a36] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed max-w-3xl">
          <strong className="text-[#e5e1e4]">General Wellness Scope:</strong> Hummingbird Fuel is designed strictly for daytime energy management, workout readiness, and sleep wellness. It is not a medical device and does not diagnose, treat, cure, or prevent any disease.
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
