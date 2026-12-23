import { Product, UseCaseScenario } from '../types';

export const PRODUCTS: Product[] = [
  {
    id: 'circadian-mastery-system',
    name: 'The 24H Circadian Mastery System',
    subtitle: 'Planned dual-phase AM/PM stack with titanium docking cradle concept',
    price: 68,
    originalPrice: 94,
    rating: 0,
    reviewCount: 0,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDeTQ10zN_dd-DqTgAB6_wF5qoo7TfEXfF_AmpFwZuSG102yJ4zbl6bzn4sbPK11XET7fATEWfBAVkstb1IlSon86qKGZn4S09_6bpWxQklXOr9tkYD_ilJr9maFXGrPoRLKNgq2EX-VX2zA_i-ICTXR8tYS1Me8ohgajolmB0_wf4DnKdLmPuPuIaUTiXAURHFJAl6NvFN3ddSRV27uZTm116ZjaK94Y6fCOgqSTrCyttxyzYaZ7w',
    altText: 'Concept render of dual Hummingbird Fuel metered spray canisters on an obsidian docking station',
    category: 'kit',
    badge: 'Lab Target Bundle • Closed Alpha/Beta',
    spraysCount: 'Target: 50 AM + 50–90 PM Actuations',
    flavorOrScent: 'Target: Citrus Zest (AM) + Alpine Mint (PM)',
    features: [
      'Dual-phase formulation goal: AM Metered Focus + PM Evening Wind-Down',
      'Planned CNC titanium docking cradle hardware concept',
      'Targeting 10 mg metered AM dosing with a 500 mg sealed safety cap',
      'Designed to pair with configurable daily ceilings and bedtime cutoff windows'
    ],
    keyIngredients: [
      { name: "Lion's Mane Extract (AM Target)", dosage: 'Target spec', benefit: 'Formulated to support daytime focus and clarity' },
      { name: 'Natural Caffeine Alkaloid (AM Target)', dosage: '10 mg / spray target', benefit: 'Targeting repeatable micro-titration without café variance' },
      { name: 'Methylated B-Complex (AM Target)', dosage: 'Target spec', benefit: 'Included as a daily metabolic cofactor target' },
      { name: 'L-Theanine Matrix (PM Target)', dosage: 'Target spec', benefit: 'Formulated to support evening calm and relaxation' },
      { name: 'Magnesium Bisglycinate (PM Target)', dosage: 'Target spec', benefit: 'Included to support evening wind-down wellness' }
    ],
    description: 'Our flagship closed alpha/beta system concept currently formulating in our labs. Designed to pair exact 10 mg metered AM caffeine titration with an evening L-Theanine and magnesium bisglycinate mist—eliminating retail coffee’s 8–9× dose variance.',
    usageProtocol: 'Target Protocol (Closed Alpha/Beta): Morning: 2–3 metered oral sprays (20–30 mg target) timed before your bedtime cutoff window. Evening: 2 sprays ~30 minutes before rest.',
    inStock: false,
    batchNumber: 'R&D-TARGET-SPEC'
  },
  {
    id: 'am-day-fuel',
    name: 'AM Day Fuel Mist',
    subtitle: 'Target 10 mg metered oral fractionation for steady daytime energy',
    price: 38,
    rating: 0,
    reviewCount: 0,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC4RE3xi6dV_0qjJVwGbcpl8O2iiPxEBtHS9USIN59c7pPLyA_Cp9LVFZoq6m-e-4QOrYTA6LMUQSSRI8SC-UOggjNJajNHGNxE5707vlyXOvTORTyMhktZAwoX_QbiknispM60hK2-wXVvp1PLXLa8PRwvtRnkwVfG95uWW9EwaZCfIZDhGPq4fZQZwhOUHNzCRK94pQ-MbCCjTxDL3nuowuATRDykX6Axjli1_1RgrpfB-Vzqpgk',
    altText: 'Concept render of Hummingbird Fuel AM Day Fuel Mist canister with amber luminescence',
    category: 'day',
    badge: 'Core Formulation Target',
    spraysCount: 'Target: 50 Metered Sprays (500 mg Cap)',
    flavorOrScent: 'Target: Citrus Zest & Yuzu Peel',
    features: [
      'Formulation target: exact 10 mg/actuation metered oral determinism',
      'Designed around a 500 mg sealed, child-resistant bottle cap (50 sprays)',
      'Zero-sugar, zero-calorie, zero-liquid-bloat carrier target',
      'Aligned with oral caffeine pharmacokinetics (~99% oral availability; swallowed)'
    ],
    keyIngredients: [
      { name: "Lion's Mane Extract (Target)", dosage: 'Formulating', benefit: 'Planned botanical pairing for daytime cognitive wellness' },
      { name: 'Metered Caffeine Alkaloid (Target)', dosage: '10 mg / spray target', benefit: 'Targeting small-increment dosing to help avoid bolus spikes' },
      { name: 'Methylfolate & B12 (Target)', dosage: 'Formulating', benefit: 'Planned daily cellular energy cofactor support' },
      { name: 'Natural Citrus Terpenes (Target)', dosage: 'Formulating', benefit: 'Sugar-free bitter-masking flavor system under testing' }
    ],
    description: 'Currently in active lab formulation and closed alpha/beta testing. Targeting a repeatable 10 mg metered oral caffeine mist paired with Lion’s Mane and B-vitamins to replace high-variance coffee and sugary energy drinks.',
    usageProtocol: 'Target Protocol (Closed Alpha/Beta): Dispense 1–3 metered oral sprays (10–30 mg target) spaced ≥60 minutes apart before your configured afternoon cutoff.',
    inStock: false,
    batchNumber: 'R&D-TARGET-SPEC'
  },
  {
    id: 'pm-night-reset',
    name: 'PM Night Reset Spray',
    subtitle: 'Non-melatonin evening wind-down & relaxation mist target',
    price: 38,
    rating: 0,
    reviewCount: 0,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAXK_9uRM1XJzIv6dDgVFpfeEI4tlZRiTRROE-HevUDbBx-icOJkG9APeduyzm0nkuQFPhA1NTZ_1HD59hBJr-_2pjgDwhzfzU4jreAo2yjA0q4E56N39_eFix2UMl8cIk2joMTB1ZImD_19sBibWFLBaqvdOSDi1KkkwUQUh12fD-If4tqYLFwRJNxeUbn6mRKfPC-EJshI8ckivJe7nQ6GLNhD3-KOdibMYQw8za2a3oFi0cR9gU',
    altText: 'Concept render of Hummingbird Fuel PM Night Reset Spray canister bathed in cyan and indigo glow',
    category: 'night',
    badge: 'Evening Formulation Target',
    spraysCount: 'Target: 90 Micro-Mists (30-Day Spec)',
    flavorOrScent: 'Target: Alpine Mint & French Lavender',
    features: [
      'Formulating with Chelated Magnesium Bisglycinate & L-Theanine',
      'Botanical chamomile apigenin blend targeted for evening calm',
      'Designed as a gentle, non-habit-forming evening wind-down ritual',
      'Target spec: zero synthetic melatonin and zero added sugar'
    ],
    keyIngredients: [
      { name: 'L-Theanine (Target)', dosage: 'Formulating', benefit: 'Targeted to support calm focus and evening decompression' },
      { name: 'Chelated Magnesium Bisglycinate (Target)', dosage: 'Formulating', benefit: 'Targeted to support physical relaxation at night' },
      { name: 'Chamomile Extract / Apigenin (Target)', dosage: 'Formulating', benefit: 'Traditional botanical included for evening wind-down' },
      { name: 'Alpine Mint Terpene (Target)', dosage: 'Formulating', benefit: 'Clean, refreshing sugar-free evening flavor profile' }
    ],
    description: 'An evening relaxation mist currently in lab formulation (closed alpha/beta). Being developed without synthetic melatonin, combining L-Theanine, magnesium bisglycinate, and chamomile extract to complement an afternoon caffeine cutoff.',
    usageProtocol: 'Target Protocol (Closed Alpha/Beta): Dispense 2 oral sprays ~30 minutes before bedtime alongside a low-light wind-down routine.',
    inStock: false,
    batchNumber: 'R&D-TARGET-SPEC'
  },
  {
    id: 'am-refills-3x',
    name: '3-Pack AM Protocol Multi-Pack',
    subtitle: 'R&D concept: multi-unit replacement pack (evaluating sealed-flask compliance)',
    price: 95,
    originalPrice: 114,
    rating: 0,
    reviewCount: 0,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA2MN4pEpAwPTP6IphPL00cZFvmtFSCDm5Li3xbw9MmWCyR6_eoep3b_0BIThdwlb1aft-R7g7bx3U42YtRE4GyTfEn3BCsmJ7n5ekDiS7vjfmo7OMQACAXWDMET_rnwms391Ds0qrLFbo20xQxJnkEOZdl1v-7puUgl8f7ztRzx4r9R3XSWyxqwMg8vc_saMWux1qCqqWrFut4nrCtcA5qdfpaBScWNuFwl9DluhVbCuH5qdtvBB8',
    altText: 'Concept render of three Hummingbird Fuel AM sealed canisters aligned in a matte black tray',
    category: 'accessory',
    badge: 'R&D Packaging Concept',
    spraysCount: 'Target: 3× 50-Spray Sealed Units',
    flavorOrScent: 'Target: Citrus Zest & Yuzu Peel',
    features: [
      'Planned multi-pack format for extended supply during future release',
      'Evaluating sealed, tamper-evident individual 500 mg max units to match safety guidance',
      'Reduced packaging waste goal using recyclable opaque materials',
      'Target bundle discount of ~15–17% vs. individual unit pricing'
    ],
    keyIngredients: [
      { name: 'AM Day Fuel Matrix (Target)', dosage: '3× Sealed Units', benefit: 'Same 10 mg/spray target formulation across 3 safety-capped flasks' }
    ],
    description: 'Packaging and multi-unit bundle concept under evaluation. To stay aligned with our 500 mg sealed, non-refillable child-resistant safety-cap architecture, this pack is being engineered around three individually sealed units rather than open bulk refills.',
    usageProtocol: 'Target Protocol: Replace depleted sealed unit with a fresh tamper-evident unit when empty.',
    inStock: false,
    batchNumber: 'R&D-PKG-CONCEPT'
  },
  {
    id: 'titanium-pocket-case',
    name: 'Precision Billet Titanium Case',
    subtitle: 'Planned Grade 5 CNC titanium protective carry shell concept',
    price: 24,
    rating: 0,
    reviewCount: 0,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAQjoI9n1UKlCxoZXQzGPEMZeewKn8XHJiFji6cq5e6IJssdWYQ3zUwr82Fez3dBzK70ODUtjUGxSbgPi5xdos_r0zspUguyDA2OISjfTQkUcrUIogtPeSogT4I33cCVL4eij_hvSLU5xW6cYLW5jmf5yuC566VFFCjfZaZ7mXRUdbTHMLNzqqiSYlZYUKZT7a3oRFfH7y_4Wz9CUXPgaKEB692AccbmD3xTU7g23wSNWfOBRlkhp8',
    altText: 'Concept render of a Grade 5 Billet Titanium protective pocket case for Hummingbird Fuel canisters',
    category: 'accessory',
    badge: 'Hardware R&D Concept',
    spraysCount: 'Protective Hardware Shell',
    flavorOrScent: 'Target: Grade 5 Titanium • ~42 g',
    features: [
      'Industrial design target: 5-axis CNC machined Grade 5 titanium sleeve',
      'Designed for shock-resistant everyday pocket protection',
      'Knurled grip and magnetic snap-cap closure currently in prototyping',
      'Planned accessory for sealed Hummingbird Fuel canisters (final warranty TBD)'
    ],
    keyIngredients: [
      { name: 'Grade 5 Titanium Alloy (Target)', dosage: 'CNC Prototype', benefit: 'Durable protective sleeve for daily pocket carry' }
    ],
    description: 'Hardware accessory concept in industrial prototyping. Designed as a machined Grade 5 titanium outer sleeve to protect sealed Hummingbird Fuel pocket canisters during travel and daily carry.',
    usageProtocol: 'Hardware Concept: Slide sealed canister into protective outer chamber; magnetic cap snaps closed.',
    inStock: false,
    batchNumber: 'R&D-HW-CONCEPT'
  },
  {
    id: 'circadian-starter-kit',
    name: 'The 24H Circadian Starter Kit',
    subtitle: 'Planned AM + PM dual-canister entry kit for closed alpha/beta testers',
    price: 68,
    originalPrice: 84,
    rating: 0,
    reviewCount: 0,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBiX3OYIqrdAAnCP0P0hW3Qf0-E2qi2AH9OB-dOEi_FyihjSnbTY6I-LDpyNz9XnGcS1jnY2pWUobMk1POLYdOX1_zv3FeAjhQ2rAjpO4v3gxMp_bLZw1LzS74XTzsu94g_0wsohVRvnI8P3JX-FopLOdGjWiaDN4aJHrGtPW7QCpPmiXYyYbLPOA1zXvFUft38iXEjKILP1efqVFD0tRJQQtC6Vr34dnEJeQTp6Sec54cs5eXmtPQ',
    altText: 'Concept render of matte-black AM and PM microdose spray canisters on dark stone',
    category: 'kit',
    badge: 'Starter Concept • Closed Alpha/Beta',
    spraysCount: 'Target: 1× AM (50) + 1× PM Canister',
    flavorOrScent: 'Target: Citrus Zest (AM) + Alpine Mint (PM)',
    features: [
      'Includes planned 1× AM Day Fuel + 1× PM Night Reset canisters',
      'Designed to test full daytime titration + evening wind-down pairing',
      'Compact matte-black pocket-sized sealed canister form factor',
      'Built to pair with 1-tap logging in our offline-first Android & Wear OS app'
    ],
    keyIngredients: [
      { name: "Lion's Mane Extract (AM Target)", dosage: 'Formulating', benefit: 'Planned daytime focus support' },
      { name: 'Natural Caffeine Alkaloid (AM Target)', dosage: '10 mg / spray target', benefit: 'Repeatable small-step dosing without coffee variance' },
      { name: 'L-Theanine & Magnesium (PM Target)', dosage: 'Formulating', benefit: 'Planned evening calm and wind-down support' }
    ],
    description: 'Entry-level AM + PM pairing concept currently under lab formulation. Combines one safety-capped AM Day Fuel canister with one PM Night Reset canister for testing full-day circadian timing workflows.',
    usageProtocol: 'Target Protocol (Closed Alpha/Beta): Morning: 1–3 oral sprays within your daily ceiling. Evening: 2 oral sprays ~30 minutes before rest.',
    inStock: false,
    batchNumber: 'R&D-TARGET-SPEC'
  },
  {
    id: 'refill-pod-bundle',
    name: 'Aviation Eco-Refill Cartridge Duo',
    subtitle: 'R&D concept: recyclable sealed aluminum AM + PM replacement duo',
    price: 54,
    originalPrice: 66,
    rating: 0,
    reviewCount: 0,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBiX3OYIqrdAAnCP0P0hW3Qf0-E2qi2AH9OB-dOEi_FyihjSnbTY6I-LDpyNz9XnGcS1jnY2pWUobMk1POLYdOX1_zv3FeAjhQ2rAjpO4v3gxMp_bLZw1LzS74XTzsu94g_0wsohVRvnI8P3JX-FopLOdGjWiaDN4aJHrGtPW7QCpPmiXYyYbLPOA1zXvFUft38iXEjKILP1efqVFD0tRJQQtC6Vr34dnEJeQTp6Sec54cs5eXmtPQ',
    altText: 'Concept render of two recyclable aluminum replacement canisters for Hummingbird Fuel',
    category: 'accessory',
    badge: 'R&D Sustainability Concept',
    spraysCount: 'Target: 1× Sealed AM + 1× Sealed PM',
    flavorOrScent: 'Target: 1× Citrus + 1× Alpine Mint',
    features: [
      'Sustainability R&D concept exploring recyclable aluminum sealed canisters',
      'Designed to slide into the optional Titanium Case without exposing liquid',
      'Evaluated strictly against sealed child-resistant 500 mg AM cap targets',
      'Target packaging reduction compared to full starter kits'
    ],
    keyIngredients: [
      { name: 'AM + PM Target Formulations', dosage: 'Sealed 2-Pack', benefit: 'Consistent target dosing in recyclable sealed aluminum' }
    ],
    description: 'Sustainability hardware concept in R&D. Explores hermetically sealed, recyclable aluminum replacement canisters (1 AM + 1 PM) that fit inside an outer protective sleeve while remaining non-openable to preserve safety-cap integrity.',
    usageProtocol: 'Hardware Concept: Swap depleted sealed aluminum canister out of protective sleeve and insert fresh sealed canister.',
    inStock: false,
    batchNumber: 'R&D-PKG-CONCEPT'
  }
];

export const USE_CASE_SCENARIOS: UseCaseScenario[] = [
  {
    id: 'usecase-workday',
    tag: 'Use Case 01 · Knowledge Work',
    title: 'Steady Morning Focus Without Café Variance',
    summary:
      'For professionals looking to replace unpredictable espresso shots or sugary energy drinks with repeatable 10 mg metered servings. Front-loading smaller morning doses and logging with 1 tap on Android or Wear OS helps keep estimated caffeine remaining visible against an afternoon cutoff.',
    workflowLabel: 'Example Workflow',
    workflowDetail: 'Front-loaded 10–30 mg servings · Configurable daily ceiling',
    icon: 'laptop_mac',
    colorClass: 'text-[#ffb59e]',
  },
  {
    id: 'usecase-training',
    tag: 'Use Case 02 · Athletic & Active Schedules',
    title: 'Portable Pre-Session Fuel With Bedtime Visibility',
    summary:
      'For runners, cyclists, and gym-goers who prefer pocket-sized, zero-sugar, zero-bloat caffeine delivery—and want to check how a late-afternoon serving impacts estimated bedtime remaining before deciding whether to take another dose.',
    workflowLabel: 'Example Workflow',
    workflowDetail: '10 mg incremental steps · Pre-bedtime cutoff check',
    icon: 'directions_run',
    colorClass: 'text-[#ffb77f]',
  },
  {
    id: 'usecase-travel',
    tag: 'Use Case 03 · Travel & Shifting Schedules',
    title: 'Offline-First Tracking Across Time Zones',
    summary:
      'For travelers and rotating-shift schedules crossing time zones or Daylight Saving changes where normal routines slip. A sealed pocket flask paired with offline-first, timezone- and DST-safe Kotlin decay tracking works on flights without needing cloud connectivity.',
    workflowLabel: 'Example Workflow',
    workflowDetail: 'Offline Android + Wear OS · Timezone & DST-safe math',
    icon: 'flight_takeoff',
    colorClass: 'text-[#00f0ff]',
  },
];
