import { ActiveScreen } from '../types';

export interface RouteState {
  screen: ActiveScreen;
  subpage?: string;
  subtab?: string;
  query?: Record<string, string>;
}

export interface NavDestination {
  id: string;
  title: string;
  category: 'Pages' | 'Cyber-Physical Modules' | 'Store Categories' | 'Interactive Tools';
  description: string;
  icon: string;
  route: RouteState;
  keywords: string[];
  badge?: string;
}

/**
 * Parses current location hash into structured route
 * Supports independent screens:
 * - #/science
 * - #/cyber-physical (or #/cyber-physical/:subtab)
 * - #/store (or #/store/:category)
 * - #/contact
 * - #/
 */
export function parseRoute(rawHash?: string): RouteState {
  const hash = rawHash !== undefined ? rawHash : (typeof window !== 'undefined' ? window.location.hash : '');
  const clean = hash.replace(/^#\/?/, '').trim();

  if (!clean || clean === 'home') {
    return { screen: 'home' };
  }

  const [pathPart, queryPart] = clean.split('?');
  const segments = pathPart.split('/').filter(Boolean);

  const query: Record<string, string> = {};
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    params.forEach((value, key) => {
      query[key] = value;
    });
  }

  const root = segments[0]?.toLowerCase();

  // Cyber-Physical Systems (Dedicated Page)
  if (root === 'cyber-physical' || root === 'cyberphysical' || root === 'clinical-explorer') {
    const subtab = segments[1]?.toLowerCase() || 'overview';
    return {
      screen: 'cyberphysical',
      subtab,
      query,
    };
  }

  // Science / Sublingual Cellular Delivery (Dedicated Page)
  if (root === 'science' || root === 'fuel' || root === 'delivery') {
    if (segments[1]?.toLowerCase() === 'cyberphysical' || segments[1]?.toLowerCase() === 'cyber-physical') {
      return {
        screen: 'cyberphysical',
        subtab: segments[2]?.toLowerCase() || 'overview',
        query,
      };
    }
    return {
      screen: 'science',
      query,
    };
  }

  // Store & Categories (Dedicated Page)
  if (root === 'store') {
    const subpage = segments[1]?.toLowerCase() || query.category || 'all';
    return {
      screen: 'store',
      subpage,
      query,
    };
  }

  // Contact & Concierge (Dedicated Page)
  if (root === 'contact') {
    return {
      screen: 'contact',
      query,
    };
  }

  return { screen: 'home' };
}

/**
 * Builds canonical hash URL for a route
 */
export function buildHash(route: RouteState): string {
  if (route.screen === 'home') {
    return '#/';
  }

  if (route.screen === 'science' || route.screen === 'fuel') {
    return '#/science';
  }

  if (route.screen === 'cyberphysical') {
    if (route.subtab && route.subtab !== 'overview') {
      return `#/cyber-physical/${route.subtab}`;
    }
    return '#/cyber-physical';
  }

  if (route.screen === 'store') {
    if (route.subpage && route.subpage !== 'all') {
      return `#/store/${route.subpage}`;
    }
    return '#/store';
  }

  if (route.screen === 'contact') {
    return '#/contact';
  }

  return '#/';
}

/**
 * Generates full absolute URL for sharing
 */
export function buildAbsoluteUrl(route: RouteState): string {
  if (typeof window === 'undefined') return '';
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${buildHash(route)}`;
}

/**
 * Updates URL hash without forcing full page reload
 */
export function updateHash(route: RouteState, replace = false) {
  if (typeof window === 'undefined') return;
  const hash = buildHash(route);
  if (window.location.hash === hash) return;

  if (replace) {
    window.history.replaceState(null, '', hash);
  } else {
    window.history.pushState(null, '', hash);
  }
}

/**
 * Searchable destinations for Command Palette (⌘K) & Mega-menu
 */
export const NAV_DESTINATIONS: NavDestination[] = [
  // Primary Pages
  {
    id: 'page-home',
    title: 'Home • Overview',
    category: 'Pages',
    description: 'Circadian protocol architecture, micro-mist delivery physics, and interactive calculator',
    icon: 'home',
    route: { screen: 'home' },
    keywords: ['home', 'overview', 'landing', 'main', 'intro']
  },
  {
    id: 'page-science',
    title: 'Science · Precision Circadian Microdosing',
    category: 'Pages',
    description: 'Bateman pharmacokinetics, McCarthy 2025 spray vs. buccal gum calibration, PSG sleep evidence, and citations',
    icon: 'biotech',
    route: { screen: 'science' },
    keywords: ['science', 'microdosing', 'bateman', 'mccarthy', 'buccal gum', 'absorption', 'formulations', 'citations']
  },
  {
    id: 'page-cyberphysical',
    title: 'Closed-Loop Bio-Control & Technical Architecture',
    category: 'Pages',
    description: 'Live Bateman PK/PD + Borbély–UMP bio-simulator, 2D Bayesian filter, Rust/UniFFI + 3-tier AI stack, and 2026 safety gates',
    icon: 'memory',
    route: { screen: 'cyberphysical', subtab: 'overview' },
    keywords: ['cyber-physical', 'pk/pd', 'bateman', 'ump', 'borbely', 'simulator', 'bayesian', 'rust', 'uniffi', 'fda']
  },
  {
    id: 'page-store',
    title: 'Store · Full Catalog & Hardware',
    category: 'Pages',
    description: '24H Mastery Kits, AM Day Fuel, PM Night Reset, and Aviation Titanium hardware',
    icon: 'storefront',
    route: { screen: 'store', subpage: 'all' },
    keywords: ['store', 'shop', 'order', 'buy', 'catalog', 'products', 'price']
  },
  {
    id: 'page-contact',
    title: 'Contact & Lab Specialists',
    category: 'Pages',
    description: 'Direct inquiry for circadian dosing protocols, lab documentation, and intro video',
    icon: 'support_agent',
    route: { screen: 'contact' },
    keywords: ['contact', 'support', 'help', 'email', 'lab', 'video']
  },

  // Scientific & Technical Sub-Modules
  {
    id: 'cp-overview',
    title: 'Bio-Control > 01. Scientific Foundations & Evidence Calibration',
    category: 'Cyber-Physical Modules',
    description: 'McCarthy 2025 spray PK calibration, Antonio 2024 delay myth debunk, ISSN sport trade-off, and sub-10s logging UX',
    icon: 'grid_view',
    route: { screen: 'cyberphysical', subtab: 'overview' },
    keywords: ['foundations', 'mccarthy', 'antonio', 'issn', 'guardrails', 'logging', 'overview'],
    badge: 'Foundations'
  },
  {
    id: 'cp-simulator',
    title: 'Bio-Control > 02. Live Bateman PK/PD & Borbély–UMP Simulator',
    category: 'Cyber-Physical Modules',
    description: 'Interactive 20h active caffeine & alertness simulator across CYP1A2 phenotypes, sleep debt, spray & buccal gum',
    icon: 'query_stats',
    route: { screen: 'cyberphysical', subtab: 'algorithm' },
    keywords: ['bateman', 'simulator', 'pk/pd', 'pharmacokinetics', 'cyp1a2', 'alertness', 'borbely', 'ump', 'curve'],
    badge: 'Live Simulator'
  },
  {
    id: 'cp-sensors',
    title: 'Bio-Control > 03. Wearables, PSG Blind Spot & 2D Bayesian AI',
    category: 'Cyber-Physical Modules',
    description: '28-day Student-t (ν=3) half-life filter, Gardiner 2025 PSG blind spot, SDNN/RMSSD isolation, and Dec 2026 wearable matrix',
    icon: 'sensors',
    route: { screen: 'cyberphysical', subtab: 'ingestion' },
    keywords: ['wearables', 'bayesian', 'student-t', 'psg', 'gardiner', 'hrv', 'sdnn', 'rmssd', 'healthkit', 'oura', 'whoop', 'garmin'],
    badge: 'Bayesian AI'
  },
  {
    id: 'cp-stack',
    title: 'Bio-Control > 04. Rust Core, 3-Tier Hybrid AI & Spray Engineering',
    category: 'Cyber-Physical Modules',
    description: '4-stage closed-loop stack (Swift/Kotlin + Rust UniFFI), on-device Foundation Models / Gemini Nano, Live Activity, and 500 mg DSHEA spray spec',
    icon: 'memory',
    route: { screen: 'cyberphysical', subtab: 'delivery' },
    keywords: ['rust', 'uniffi', 'hybrid ai', 'gemini nano', 'foundation models', 'jitai', 'live activity', 'widgetkit', 'spray', 'dshea'],
    badge: 'Tech Stack'
  },
  {
    id: 'cp-regulatory',
    title: 'Bio-Control > 05. 2026 Compliance Matrix & Rust Safety Gates',
    category: 'Cyber-Physical Modules',
    description: 'Interactive 4-gate pharmacological safety tester plus FDA Jan 2026, EU MDR/AI Act, FTC HBNR, Apple 5.1.3, Play API 36, and GDPR/MHMDA controls',
    icon: 'gavel',
    route: { screen: 'cyberphysical', subtab: 'regulatory' },
    keywords: ['fda', 'regulatory', 'compliance', 'safety gate', 'fluvoxamine', 'eu mdr', 'ftc', 'cloudkit', 'gdpr', 'mhmda'],
    badge: 'Safety & 2026 Rules'
  },

  // Store Subpages & Categories
  {
    id: 'store-kits',
    title: 'Store > Circadian Starter Kits & Titanium Case',
    category: 'Store Categories',
    description: 'All-in-one day/night starter packages with milled aviation titanium pocket case',
    icon: 'inventory_2',
    route: { screen: 'store', subpage: 'kit' },
    keywords: ['starter kit', 'circadian kit', 'titanium case', 'hardware', 'bundle'],
    badge: 'Hardware'
  },
  {
    id: 'store-day',
    title: 'Store > AM Day Fuel (Lion’s Mane + Methyl B12)',
    category: 'Store Categories',
    description: 'Rapid cognitive ignition micro-mist with sustained zero-crash focus',
    icon: 'wb_sunny',
    route: { screen: 'store', subpage: 'day' },
    keywords: ['am fuel', 'day fuel', 'lions mane', 'morning', 'energy spray', 'focus'],
    badge: 'AM Fuel'
  },
  {
    id: 'store-night',
    title: 'Store > PM Night Reset (L-Theanine + Magnesium)',
    category: 'Store Categories',
    description: 'Parasympathetic vagal trigger for deep slow-wave delta sleep',
    icon: 'nights_stay',
    route: { screen: 'store', subpage: 'night' },
    keywords: ['pm reset', 'night spray', 'theanine', 'magnesium', 'sleep', 'delta waves'],
    badge: 'PM Reset'
  },
  {
    id: 'store-refills',
    title: 'Store > Refill 3-Packs & Refill Duos',
    category: 'Store Categories',
    description: 'High-yield eco-refill cartridges for your titanium Hummingbird chassis',
    icon: 'recycling',
    route: { screen: 'store', subpage: 'refills' },
    keywords: ['refills', 'cartridges', '3-pack', 'replacements', 'eco'],
    badge: 'Refills'
  },
  {
    id: 'store-coa',
    title: 'Store > COA Purity Reports & Batch Verification',
    category: 'Store Categories',
    description: 'Inspect third-party HPLC purity, heavy metal zero-tolerance, and batch certificates',
    icon: 'verified_user',
    route: { screen: 'store', subpage: 'coa' },
    keywords: ['coa', 'certificate of analysis', 'batch', 'hplc', 'purity', 'testing', 'lab report'],
    badge: 'Lab Verified'
  },

  // Interactive Tools
  {
    id: 'tool-spray-sim',
    title: 'Tool • Sublingual Aerosol Mist Simulator',
    category: 'Interactive Tools',
    description: 'Simulate high-velocity acoustic micro-droplet plume physics in real time',
    icon: 'stream',
    route: { screen: 'cyberphysical', subtab: 'delivery' },
    keywords: ['spray demo', 'mist simulator', 'droplet animation', 'spray test', 'plume']
  },
  {
    id: 'tool-calculator',
    title: 'Tool • Circadian Microdose Protocol Calculator',
    category: 'Interactive Tools',
    description: 'Calculate your personalized AM/PM micro-mist schedule based on wake time & metabolic rate',
    icon: 'calculate',
    route: { screen: 'home' },
    keywords: ['calculator', 'dosing', 'schedule', 'custom dosage', 'protocol']
  }
];
