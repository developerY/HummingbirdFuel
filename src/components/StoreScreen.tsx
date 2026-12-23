import React, { useState, useEffect, useMemo } from 'react';
import { Product } from '../types';

interface StoreScreenProps {
  products: Product[];
  onAddToCart: (product: Product, isSubscription: boolean, quantity?: number) => void;
  onViewProduct: (product: Product) => void;
  onOpenCoaModal?: (batchId: string) => void;
  activeSubpage?: string;
  onNavigateSubpage?: (subpage: string) => void;
  onShowToast?: (message: string) => void;
}

export const StoreScreen: React.FC<StoreScreenProps> = ({
  products,
  onAddToCart,
  onViewProduct,
  activeSubpage,
  onNavigateSubpage,
}) => {
  // Navigation, Category Filters, Search & Sorting
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [subscriptionMode, setSubscriptionMode] = useState<Record<string, boolean>>({});

  // Bundle Customizer Algorithm Stack state
  const [customAmIndex, setCustomAmIndex] = useState<number>(0);
  const [customPmCount, setCustomPmCount] = useState<number>(1);
  const [includeDock, setIncludeDock] = useState<boolean>(false);

  // Target QA benchmarks modal
  const [coaTargetModal, setCoaTargetModal] = useState<boolean>(false);

  useEffect(() => {
    if (activeSubpage) {
      if (activeSubpage === 'coa') {
        const coaSection = document.getElementById('coa-section');
        if (coaSection) {
          coaSection.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        setSelectedFilter(activeSubpage);
      }
    }
  }, [activeSubpage]);

  // Deduplicate defensively by product.id so no product is ever repeated
  const uniqueProducts = useMemo(() => {
    const seen = new Set<string>();
    return products.filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  }, [products]);

  const toggleSubscription = (productId: string) => {
    setSubscriptionMode((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handleFilterChange = (filterId: string) => {
    setSelectedFilter(filterId);
    onNavigateSubpage?.(filterId);
  };

  const masteryProduct =
    uniqueProducts.find((p) => p.id === 'circadian-mastery-system') || uniqueProducts[0];

  // Customizer Data (Target Formulations)
  const amOptions = [
    { title: '10 mg Metered Target Matrix', shortTitle: '10 mg Target', sub: 'Target: 50 Sprays · 500 mg Cap', price: 38 },
    { title: '5 mg Gentle Target Matrix', shortTitle: '5 mg Target', sub: 'Target: 50 Sprays · 250 mg Cap', price: 36 },
    { title: 'Zero-Caffeine Adaptogen Target', shortTitle: 'Zero-Caf Target', sub: "Planned Lion's Mane + B12", price: 36 },
  ];

  const selectedAm = amOptions[customAmIndex];
  const pmUnitPrice = 38;
  const dockPrice = includeDock ? 24 : 0;
  const customGross = selectedAm.price + customPmCount * pmUnitPrice + dockPrice;
  const customItemCount = 1 + customPmCount + (includeDock ? 1 : 0);
  const customDiscountRate = customItemCount >= 3 ? 0.25 : 0.15;
  const customDiscountVal = customGross * customDiscountRate;
  const customFinalTotal = customGross - customDiscountVal;

  const handleCustomStackAddToCart = () => {
    if (!masteryProduct) return;
    const customBundleProduct: Product = {
      id: `custom-stack-${Date.now()}`,
      name: `Draft Circadian Protocol (${selectedAm.shortTitle} + ${customPmCount}× PM${includeDock ? ' + Dock' : ''})`,
      subtitle: 'Planned target configuration (closed alpha/beta — formulating in lab)',
      price: customFinalTotal,
      rating: 0,
      reviewCount: 0,
      image: masteryProduct.image,
      altText: 'Planned custom circadian stack concept',
      category: 'kit',
      spraysCount: `Target: 50 AM + ${customPmCount * 90} PM Actuations`,
      flavorOrScent: 'Target Multi-Phase Flavor Profile',
      features: [
        `AM Day Fuel Target: ${selectedAm.title}`,
        `PM Night Reset Target: ${customPmCount}× Unit Concept`,
        includeDock ? 'Includes Planned Titanium Dock Concept' : 'Sealed pocket flask concept',
      ],
      keyIngredients: masteryProduct.keyIngredients,
      description:
        'Draft protocol configuration saved for reference during closed alpha/beta lab development.',
      usageProtocol: 'Target protocol subject to closed alpha/beta validation.',
      inStock: false,
      batchNumber: 'R&D-TARGET-SPEC',
    };

    onAddToCart(customBundleProduct, false, 1);
  };

  // Single unified filtered & sorted product list (every product displayed once, none deleted)
  const filteredProducts = useMemo(() => {
    return uniqueProducts
      .filter((p) => {
        let matchesCategory = true;
        if (selectedFilter === 'systems' || selectedFilter === 'kit') matchesCategory = p.category === 'kit';
        else if (selectedFilter === 'day') matchesCategory = p.category === 'day';
        else if (selectedFilter === 'night') matchesCategory = p.category === 'night';
        else if (selectedFilter === 'refills' || selectedFilter === 'accessory')
          matchesCategory = p.category === 'accessory';

        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q);

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return 0;
      });
  }, [uniqueProducts, selectedFilter, searchQuery, sortBy]);

  return (
    <div className="w-full bg-[#0e0e10] text-[#e5e1e4] relative overflow-hidden">
      {/* Dynamic Atmospheric Glow Background Nodes */}
      <div className="absolute top-12 left-1/4 w-96 h-96 bg-[#ff5a1f]/10 rounded-full blur-[140px] pointer-events-none -z-10"></div>
      <div className="absolute top-96 right-10 w-[480px] h-[480px] bg-[#ff8a00]/5 rounded-full blur-[160px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-40 left-10 w-80 h-80 bg-[#00f0ff]/5 rounded-full blur-[150px] pointer-events-none -z-10"></div>

      {/* SECTION 1: Top Lab Formulation Banner & Store Header */}
      <section className="w-full max-w-[1280px] mx-auto px-5 md:px-12 pt-8 md:pt-12 pb-6">
        <div className="flex flex-col gap-5">
          {/* Prominent Lab Formulation Status Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-[#1f1713] via-[#1a1618] to-[#13171d] border border-[#ff5a1f]/45 px-5 py-4 md:px-6 md:py-5 shadow-[0_0_28px_rgba(255,90,31,0.12)] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#ff5a1f]/15 border border-[#ff5a1f]/40 flex items-center justify-center shrink-0 text-[#ffb59e] mt-0.5">
                <span className="material-symbols-outlined text-[22px]">science</span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-[#ffb77f] uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff5a1f] animate-pulse"></span>
                    Lab R&amp;D Status
                  </span>
                  <span className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">
                    {uniqueProducts.length} Formulations &amp; Hardware Concepts
                  </span>
                </div>
                <h2 className="font-['Space_Grotesk'] text-lg md:text-xl font-bold text-[#e5e1e4] tracking-tight">
                  Current Products Formulating in Our Labs
                </h2>
                <p className="font-['Manrope'] text-xs sm:text-sm text-[#e4beb3]/80 mt-0.5 leading-relaxed">
                  Every product below is actively being formulated, stability-tested, and refined in our labs prior to commercial release. Browse the complete lineup and inspect formula specs below.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-start md:self-center px-3.5 py-2 rounded-xl bg-[#121318] border border-[#282a36] font-['JetBrains_Mono'] text-[11px] text-[#ffb59e]">
              <span className="material-symbols-outlined text-[16px] text-[#ff5a1f]">biotech</span>
              <span>ACTIVE LAB FORMULATION</span>
            </div>
          </div>

          {/* Main Title & Breadcrumb Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
            <div>
              <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-xs text-[#8d90a5] uppercase mb-1">
                <span className="text-[#ff5a1f]">Store</span>
                <span>/</span>
                <span>Complete Lab Lineup</span>
              </div>
              <h1 className="font-['Space_Grotesk'] text-3xl md:text-5xl font-bold text-[#e5e1e4] tracking-tight">
                Precision Circadian Formulations
              </h1>
            </div>
            <p className="font-['Manrope'] text-sm md:text-base text-[#e4beb3]/80 max-w-md leading-relaxed">
              Explore all {uniqueProducts.length} formulations, kits, refills, and hardware accessories currently in development in our labs.
            </p>
          </div>

          {/* Single Unified Filter, Search & Sort Bar */}
          <div className="flex flex-col gap-4 pt-4 border-t border-[#282a36]/60">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              {/* Category Chips */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                {[
                  { id: 'all', label: `ALL CONCEPTS (${uniqueProducts.length})` },
                  { id: 'systems', label: 'CIRCADIAN SYSTEMS' },
                  { id: 'day', label: 'DAY TARGETS' },
                  { id: 'night', label: 'NIGHT TARGETS' },
                  { id: 'refills', label: 'HARDWARE & R&D PACKS' },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => handleFilterChange(btn.id)}
                    className={`px-4 py-2 rounded-lg font-['JetBrains_Mono'] text-xs uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border ${
                      selectedFilter === btn.id
                        ? 'border-[#ff5a1f] bg-[#1c1b1d] text-[#e5e1e4] font-bold shadow-[0_0_15px_rgba(255,90,31,0.2)]'
                        : 'border-[#282a36] bg-[#121318] text-[#8d90a5] hover:text-[#e5e1e4] hover:bg-[#1c1b1d]'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              {/* Search & Sort Controls */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative w-full sm:w-56">
                  <input
                    type="text"
                    placeholder="Search formulas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#1c1b1d] border border-[#282a36] rounded-lg pl-9 pr-3 py-2 text-xs text-[#e5e1e4] focus:border-[#ff5a1f] focus:outline-none placeholder:text-[#8d90a5]/60"
                  />
                  <span className="material-symbols-outlined absolute left-2.5 top-2 text-[#8d90a5] text-[16px]">
                    search
                  </span>
                </div>

                <div className="relative inline-block w-full sm:w-48">
                  <select
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none bg-[#1c1b1d] text-[#e5e1e4] font-['JetBrains_Mono'] text-xs px-4 py-2 rounded-lg border border-[#282a36] focus:outline-none focus:border-[#ff5a1f] cursor-pointer"
                  >
                    <option value="featured">Featured Order</option>
                    <option value="price-asc">Target Price: Low to High</option>
                    <option value="price-desc">Target Price: High to Low</option>
                  </select>
                  <span className="material-symbols-outlined text-[#8d90a5] absolute right-2.5 top-2 pointer-events-none text-[18px]">
                    expand_more
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Unified Complete Product Catalog (Every Product Displayed Exactly Once) */}
      <section className="w-full max-w-[1280px] mx-auto px-5 md:px-12 py-6">
        {filteredProducts.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#121318] border border-[#282a36] text-center space-y-3">
            <span className="material-symbols-outlined text-[32px] text-[#8d90a5]">search_off</span>
            <p className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
              No matching formulations found
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-lg bg-[#1c1b1d] border border-[#ff5a1f]/40 text-[#ffb59e] font-['JetBrains_Mono'] text-xs cursor-pointer hover:bg-[#ff5a1f] hover:text-[#0e0e10] transition-colors"
            >
              Show All {uniqueProducts.length} Formulations
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => {
              const isSub = !!subscriptionMode[product.id];
              const finalPrice = isSub ? product.price * 0.85 : product.price;

              return (
                <div
                  key={product.id}
                  className="rounded-2xl bg-[#121318] border border-[#282a36] p-6 flex flex-col justify-between shadow-xl relative group hover:border-[#ff5a1f]/35 transition-all"
                >
                  {product.badge && (
                    <div className="absolute -top-3 left-6 px-3.5 py-0.5 rounded-full bg-gradient-to-r from-[#ff5a1f] to-[#ff8a00] text-[#0e0e10] font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-widest shadow-md">
                      {product.badge}
                    </div>
                  )}

                  <div>
                    {/* Image container */}
                    <div className="w-full h-64 rounded-xl overflow-hidden bg-[#2a2a2c] mb-5 relative flex items-center justify-center border border-[#282a36]">
                      <img
                        src={product.image}
                        alt={product.altText}
                        onClick={() => onViewProduct(product)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                      />
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#0e0e10]/90 backdrop-blur-md text-[#ffb77f] font-['JetBrains_Mono'] text-[10px] font-bold border border-amber-400/35 uppercase">
                        Formulating in Lab
                      </span>

                      <button
                        type="button"
                        onClick={() => onViewProduct(product)}
                        className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#121318]/90 hover:bg-[#201f21] text-xs font-['JetBrains_Mono'] text-[#e5e1e4] border border-[#282a36] opacity-90 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                        <span>Formula Specs</span>
                      </button>
                    </div>

                    {/* Header info */}
                    <div className="flex justify-between items-baseline mb-1.5 gap-2">
                      <h3
                        onClick={() => onViewProduct(product)}
                        className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4] hover:text-[#ff5a1f] cursor-pointer leading-snug"
                      >
                        {product.name}
                      </h3>
                      <div className="text-right shrink-0">
                        <span className="font-['Space_Grotesk'] text-xl font-bold text-[#ff5a1f]">
                          ${finalPrice.toFixed(2)}
                        </span>
                        {product.originalPrice && !isSub && (
                          <span className="text-[#8d90a5] font-['Manrope'] text-sm line-through ml-1.5">
                            ${product.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="font-['JetBrains_Mono'] text-[11px] text-[#ffb59e]/80 mb-3">
                      {product.subtitle}
                    </p>

                    <p className="font-['Manrope'] text-xs sm:text-sm text-[#e4beb3]/80 mb-4 leading-relaxed">
                      {product.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-5">
                      <span className="px-2.5 py-1 rounded bg-[#201f21] border border-[#282a36] font-['JetBrains_Mono'] text-xs text-[#8d90a5]">
                        {product.spraysCount}
                      </span>
                      <span className="px-2.5 py-1 rounded bg-[#201f21] border border-[#282a36] font-['JetBrains_Mono'] text-xs text-[#ffb77f]">
                        {product.flavorOrScent}
                      </span>
                    </div>

                    {/* Planned Autoship Preview Toggle */}
                    <div className="p-2.5 rounded-lg bg-[#1c1b1d] border border-[#282a36] mb-5 flex items-center justify-between text-xs font-['JetBrains_Mono']">
                      <div>
                        <span className="text-[#e5e1e4] font-bold block">Planned Autoship (-15%)</span>
                        <span className="text-[10px] text-[#8d90a5]">Target refill cadence: 45 days</span>
                      </div>
                      <button
                        type="button"
                        aria-label={`Toggle planned autoship pricing for ${product.name}`}
                        onClick={() => toggleSubscription(product.id)}
                        className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                          isSub ? 'bg-[#ff5a1f]' : 'bg-[#2a2a2c]'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                            isSub ? 'right-0.5' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewProduct(product)}
                      className="px-4 py-3 rounded-lg bg-[#1c1b1d] hover:bg-[#2a2a2c] border border-[#282a36] text-[#e5e1e4] font-['JetBrains_Mono'] text-xs uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      Specs
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToCart(product, isSub, 1)}
                      className="flex-1 py-3 rounded-lg bg-gradient-to-r from-[#ff5a1f] to-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs sm:text-sm uppercase tracking-wide hover:brightness-110 shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">bookmark_add</span>
                      <span>Save to Queue (${finalPrice.toFixed(2)} est.)</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 3: Interactive Protocol Stack Configurator */}
      <section className="w-full max-w-[1280px] mx-auto px-5 md:px-12 py-10">
        <div className="rounded-2xl bg-[#1c1b1d] border border-[#282a36] p-6 md:p-10 relative overflow-hidden shadow-2xl">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-8 md:gap-10">
            {/* Customizer Controls */}
            <div className="flex-1 w-full flex flex-col gap-6">
              <div>
                <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-xs text-[#ffb59e] uppercase mb-1">
                  <span className="material-symbols-outlined text-[16px]">tune</span>
                  <span>Protocol Stack Estimator (Lab Preview)</span>
                </div>
                <h2 className="font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-[#e5e1e4]">
                  Build Your Custom Circadian Protocol
                </h2>
                <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 mt-1">
                  Preview a target AM + PM combination while we finalize closed alpha/beta lab formulations. Planned bundle targets aim for 15% savings on 2 items and 25% on 3+ items (public ordering not yet open).
                </p>
              </div>

              {/* Option 1: Daytime Mist Selection */}
              <div className="flex flex-col gap-2.5">
                <label className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] uppercase font-semibold flex items-center justify-between">
                  <span>1. Select AM Day Mist Strength</span>
                  <span className="text-[#ffb59e] font-normal">{selectedAm.title}</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {amOptions.map((opt, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCustomAmIndex(i)}
                      className={`p-4 rounded-xl text-left transition-all border cursor-pointer ${
                        customAmIndex === i
                          ? 'bg-[#201f21] border-[#ff5a1f] shadow-md'
                          : 'bg-[#0e0e10] border-[#282a36] hover:bg-[#201f21]'
                      }`}
                    >
                      <div className="font-['Space_Grotesk'] text-base font-bold text-[#e5e1e4]">
                        {opt.shortTitle}
                      </div>
                      <div className="font-['Manrope'] text-xs text-[#8d90a5] mt-0.5">{opt.sub}</div>
                      <div className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] font-bold mt-2">
                        ${opt.price} / unit
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Option 2: Nighttime Mist Quantity Stepper */}
              <div className="flex flex-col gap-2.5">
                <label className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] uppercase font-semibold flex items-center justify-between">
                  <span>2. PM Night Reset Sprays</span>
                  <span className="text-[#00f0ff] font-normal">
                    {customPmCount} Month Supply ({customPmCount * 90} Sprays)
                  </span>
                </label>
                <div className="flex items-center gap-4 bg-[#0e0e10] border border-[#282a36] p-4 rounded-xl">
                  <button
                    onClick={() => setCustomPmCount(Math.max(1, customPmCount - 1))}
                    className="w-10 h-10 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center font-['Space_Grotesk'] text-lg cursor-pointer"
                    type="button"
                  >
                    -
                  </button>
                  <div className="flex-1 text-center">
                    <span className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4]">
                      {customPmCount}
                    </span>
                    <span className="font-['Manrope'] text-xs text-[#8d90a5] ml-2">
                      Canisters ($38 each)
                    </span>
                  </div>
                  <button
                    onClick={() => setCustomPmCount(Math.min(4, customPmCount + 1))}
                    className="w-10 h-10 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] flex items-center justify-center font-['Space_Grotesk'] text-lg cursor-pointer"
                    type="button"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Option 3: Titanium Dock Add-on */}
              <label
                onClick={() => setIncludeDock(!includeDock)}
                className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                  includeDock ? 'bg-[#201f21] border-[#ff5a1f]' : 'bg-[#0e0e10] border-[#282a36]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={includeDock}
                    onChange={(e) => setIncludeDock(e.target.checked)}
                    className="w-4 h-4 text-[#ff5a1f] accent-[#ff5a1f]"
                  />
                  <div>
                    <span className="font-['Space_Grotesk'] text-base font-bold text-[#e5e1e4]">
                      Include Titanium Dual Dock
                    </span>
                    <span className="font-['Manrope'] text-xs text-[#8d90a5] block">
                      Aerospace CNC Machined Dock (+$24)
                    </span>
                  </div>
                </div>
                <span className="font-['JetBrains_Mono'] text-xs text-[#ffb77f]">
                  {includeDock ? 'Included' : 'Optional'}
                </span>
              </label>
            </div>

            {/* Protocol Live Summary Ledger */}
            <div className="w-full lg:w-96 rounded-xl bg-[#201f21] border border-[#282a36] p-6 flex flex-col justify-between gap-6 shrink-0 shadow-lg">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between pb-3 border-b border-[#282a36]">
                  <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] uppercase font-bold">
                    Protocol Ledger
                  </span>
                  <span className="px-2 py-0.5 rounded font-['JetBrains_Mono'] text-[10px] font-bold bg-[#ff5a1f]/20 text-[#ffb59e]">
                    {customItemCount >= 3 ? '25% POWER STACK APPLIED' : '15% BUNDLE APPLIED'}
                  </span>
                </div>

                {/* Item Breakdown List */}
                <div className="space-y-2 text-xs font-['Manrope']">
                  <div className="flex justify-between text-[#e4beb3]/80">
                    <span>1x AM Day Fuel ({selectedAm.shortTitle})</span>
                    <span className="text-[#e5e1e4] font-['JetBrains_Mono']">${selectedAm.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#e4beb3]/80">
                    <span>{customPmCount}x PM Night Reset Spray</span>
                    <span className="text-[#e5e1e4] font-['JetBrains_Mono']">
                      ${(customPmCount * pmUnitPrice).toFixed(2)}
                    </span>
                  </div>
                  {includeDock && (
                    <div className="flex justify-between text-[#e4beb3]/80">
                      <span>1x Titanium Dual Dock</span>
                      <span className="text-[#e5e1e4] font-['JetBrains_Mono']">$24.00</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#282a36] space-y-1.5 font-['JetBrains_Mono'] text-xs">
                  <div className="flex justify-between text-[#8d90a5]">
                    <span>Gross Subtotal</span>
                    <span>${customGross.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#ff5a1f]">
                    <span>Bundle Optimization</span>
                    <span>-${customDiscountVal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#8d90a5]">
                    <span>Availability</span>
                    <span className="text-[#ffb77f]">Closed Alpha / Beta Only</span>
                  </div>
                </div>
              </div>

              {/* Total & Save Draft Stack CTA */}
              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-baseline justify-between">
                  <span className="font-['JetBrains_Mono'] text-xs text-[#8d90a5] uppercase">
                    TARGET ESTIMATE
                  </span>
                  <div className="text-right">
                    <span className="font-['Space_Grotesk'] text-2xl font-bold text-[#e5e1e4]">
                      ${customFinalTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCustomStackAddToCart}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-[#ff5a1f] to-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-sm uppercase tracking-wider hover:brightness-110 shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <span className="material-symbols-outlined text-[20px]">layers</span>
                  <span>Save Draft Stack to Queue</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Planned Quality Benchmarks & Target Kinetics Model */}
      <section id="coa-section" className="w-full max-w-[1280px] mx-auto px-5 md:px-12 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center">
          {/* Planned Lab Quality Standards Card */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-xs text-[#ffb59e] uppercase">
              <span className="material-symbols-outlined text-[16px]">biotech</span>
              <span>Target Lab Quality Standards (Pre-Release)</span>
            </div>

            <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-[#e5e1e4]">
              Planned 3rd-Party Lab CoA Benchmarks
            </h2>

            <p className="font-['Manrope'] text-sm md:text-base text-[#e4beb3]/80 leading-relaxed">
              Because our formulations are currently in closed alpha/beta lab development, commercial Certificates of Analysis (CoAs) have not yet been issued. Our quality target is to have every future commercial batch independently tested by accredited third-party laboratories via HPLC and mass spectrometry prior to public release.
            </p>

            {/* Honest Pre-Release Target Benchmarks Trigger */}
            <div className="bg-[#1c1b1d] border border-[#282a36] p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-1">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[#ffb77f] text-[20px] mt-0.5 shrink-0">
                  assignment_turned_in
                </span>
                <div>
                  <div className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] font-bold uppercase">
                    Batch CoA Lookup Opens Upon Commercial Launch
                  </div>
                  <div className="font-['Manrope'] text-xs text-[#8d90a5] mt-0.5">
                    Inspect the purity, dosing tolerance, and microbial targets we are engineering toward.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCoaTargetModal(true)}
                className="px-4 py-2 rounded-lg bg-[#2a2a2c] hover:bg-[#353437] text-[#ffb77f] font-['JetBrains_Mono'] text-xs uppercase tracking-wider font-semibold transition-all shrink-0 cursor-pointer"
              >
                View Target QA Specs
              </button>
            </div>

            {/* Target Lab Standards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-[#0e0e10] border border-[#282a36] text-center">
                <span className="material-symbols-outlined text-[#ffb59e] text-[24px] mb-1">verified</span>
                <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] block font-semibold">cGMP GOAL</span>
                <span className="font-['Manrope'] text-[11px] text-[#8d90a5]">3rd-Party Manufacturing Target</span>
              </div>
              <div className="p-3 rounded-lg bg-[#0e0e10] border border-[#282a36] text-center">
                <span className="material-symbols-outlined text-[#00f0ff] text-[24px] mb-1">science</span>
                <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] block font-semibold">HPLC ASSAY</span>
                <span className="font-['Manrope'] text-[11px] text-[#8d90a5]">Planned Dose Verification</span>
              </div>
              <div className="p-3 rounded-lg bg-[#0e0e10] border border-[#282a36] text-center">
                <span className="material-symbols-outlined text-[#ffb95a] text-[24px] mb-1">eco</span>
                <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] block font-semibold">CLEAN TARGET</span>
                <span className="font-['Manrope'] text-[11px] text-[#8d90a5]">Zero Artificial Dyes</span>
              </div>
              <div className="p-3 rounded-lg bg-[#0e0e10] border border-[#282a36] text-center">
                <span className="material-symbols-outlined text-[#ffb77f] text-[24px] mb-1">block</span>
                <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] block font-semibold">ZERO SUGAR</span>
                <span className="font-['Manrope'] text-[11px] text-[#8d90a5]">Target Carrier Spec</span>
              </div>
            </div>
          </div>

          {/* Illustrative Pharmacokinetic Fractionation Model Chart (Aligned with McCarthy 2025 & Wyatt 2004) */}
          <div className="lg:col-span-5 bg-[#201f21] border border-[#282a36] p-6 rounded-2xl flex flex-col gap-4 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] uppercase font-bold">
                TARGET FRACTIONATION PROFILE
              </span>
              <div className="text-right">
                <span className="font-['JetBrains_Mono'] text-xs text-[#ff5a1f] font-semibold block">
                  ILLUSTRATIVE MODEL TARGET
                </span>
                <span className="font-['JetBrains_Mono'] text-[10px] text-[#8d90a5]">
                  Oral caffeine PK · Tmax ~90 min (McCarthy 2025)
                </span>
              </div>
            </div>

            {/* Illustrative Bolus Spike vs. Front-Loaded Microdose Plateau Chart */}
            <div className="w-full h-48 relative flex items-end pt-4 pb-2">
              <svg className="w-full h-full overflow-visible" fill="none" viewBox="0 0 300 120">
                {/* Comfort ceiling reference line */}
                <line className="text-[#ff5a1f]/40" stroke="currentColor" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="300" y1="45" y2="45" />
                <line className="text-[#353437]/40" stroke="currentColor" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="300" y1="80" y2="80" />
                <line className="text-[#353437]/50" stroke="currentColor" strokeWidth="1" x1="0" x2="300" y1="112" y2="112" />

                {/* 200+ mg Bolus Drink: spikes past ceiling & decays with high bedtime residual */}
                <path
                  className="text-[#8d90a5]"
                  d="M 0 112 C 45 108, 65 10, 95 14 C 135 20, 210 55, 300 72"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  strokeWidth="2"
                />

                {/* Front-Loaded 10 mg Microdose Target: stays below ceiling & clears low by bedtime */}
                <path
                  className="text-[#ff5a1f]"
                  d="M 0 112 C 35 106, 65 62, 105 58 C 145 54, 175 64, 215 84 C 248 98, 276 104, 300 107"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />

                <circle className="text-[#ffb59e]" cx="105" cy="58" fill="currentColor" r="4" />
                <circle className="text-[#00f0ff]" cx="296" cy="107" fill="currentColor" r="4" />
              </svg>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs font-['Manrope'] pt-2 bg-[#1c1b1d] border border-[#282a36] p-3 rounded-lg gap-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-1 bg-[#ff5a1f] rounded"></span>
                <span className="text-[#e5e1e4] font-medium">Front-Loaded Microdose Target</span>
              </div>
              <div className="flex items-center gap-2 text-[#8d90a5]">
                <span className="w-3 h-1 bg-[#8d90a5] rounded"></span>
                <span>200+ mg Bolus Spike &amp; Carryover</span>
              </div>
            </div>
            <p className="font-['JetBrains_Mono'] text-[10px] text-fuchsia-300/85 leading-relaxed">
              Personal wellness estimation model (not a medical claim). Bloodstream PK validation: experimental work in progress.
            </p>
          </div>
        </div>
      </section>

      {/* Planned QA Target Benchmarks Modal */}
      {coaTargetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setCoaTargetModal(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
          <div className="relative w-full max-w-lg bg-[#121318] border border-[#282a36] rounded-2xl shadow-2xl p-6 z-10">
            <div className="flex justify-between items-center pb-3 border-b border-[#282a36] mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ffb77f] text-[22px]">science</span>
                <span className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Target 3rd-Party QA Benchmarks
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCoaTargetModal(false)}
                className="text-[#8d90a5] hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-400/30 text-xs font-['Manrope'] text-[#e4beb3]/90 mb-4 leading-relaxed">
              <strong className="text-[#ffb77f]">Pre-Release Notice:</strong> These values represent our engineering quality targets—not certified results from a commercial production lot. Independent 3rd-party CoAs will be published for each lot prior to general public availability.
            </div>

            <div className="space-y-3 text-xs font-['JetBrains_Mono'] mb-6">
              <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex justify-between gap-3">
                <span className="text-[#8d90a5]">Heavy Metals Target (Pb, Cd, As, Hg):</span>
                <span className="text-[#ffb59e] font-bold text-right">Target: Below USP Limits</span>
              </div>
              <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex justify-between gap-3">
                <span className="text-[#8d90a5]">HPLC Dose Uniformity Goal:</span>
                <span className="text-[#ffb77f] font-bold text-right">Target: 10 mg ±2% / actuation</span>
              </div>
              <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex justify-between gap-3">
                <span className="text-[#8d90a5]">Microbial Purity Standard:</span>
                <span className="text-[#00f0ff] font-bold text-right">Target: USP &lt;61&gt;/&lt;62&gt; Pass</span>
              </div>
              <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex justify-between gap-3">
                <span className="text-[#8d90a5]">Sealed Flask Payload Cap:</span>
                <span className="text-[#e5e1e4] font-bold text-right">Target: ≤500 mg AM Max</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCoaTargetModal(false)}
              className="w-full py-2.5 rounded-lg bg-[#ff5a1f] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs uppercase tracking-wider hover:bg-[#ff8a00] cursor-pointer"
            >
              Close Target Specs
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
