import React, { useState } from 'react';
import { Product } from '../types';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, isSubscription: boolean, quantity: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isSubscription, setIsSubscription] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'ingredients' | 'protocol'>('overview');

  if (!product) return null;

  const currentPrice = isSubscription ? product.price * 0.85 : product.price;

  const handleAdd = () => {
    onAddToCart(product, isSubscription, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-md" />

      <div className="relative w-full max-w-3xl max-h-[90vh] bg-[#121318] border border-[#282a36] rounded-2xl shadow-2xl overflow-y-auto z-10 flex flex-col">
        {/* Header Bar */}
        <div className="p-4 md:px-6 border-b border-[#282a36] flex items-center justify-between bg-[#1c1b1d] sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ffb77f] text-[16px]">science</span>
            <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] uppercase tracking-wider font-semibold">
              Lab Target Spec: {product.batchNumber} · Closed Alpha/Beta
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-[#8d90a5] hover:text-[#e5e1e4] p-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Column: Image and Target Specs */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="w-full aspect-square rounded-xl bg-[#2a2a2c] overflow-hidden border border-[#282a36] relative flex items-center justify-center">
              <img
                src={product.image}
                alt={product.altText}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded bg-[#0e0e10]/85 backdrop-blur-md text-[#ffb77f] font-['JetBrains_Mono'] text-[10px] uppercase tracking-wider font-bold border border-[#ffb77f]/35">
                Lab R&amp;D Target
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#1c1b1d] border border-[#282a36] text-xs font-['JetBrains_Mono'] space-y-2">
              <div className="flex justify-between gap-2">
                <span className="text-[#8d90a5]">Target Count:</span>
                <span className="text-[#e5e1e4] text-right">{product.spraysCount}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8d90a5]">Delivery Target:</span>
                <span className="text-[#ffb77f] text-right">Metered Oral (~10 mg)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8d90a5]">Flavor / Build:</span>
                <span className="text-[#00f0ff] text-right">{product.flavorOrScent}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8d90a5]">3rd-Party CoA:</span>
                <span className="text-amber-300 text-right">Planned Pre-Launch</span>
              </div>
            </div>
          </div>

          {/* Right Column: Details, Tabs & Draft Queue Preview */}
          <div className="md:col-span-7 flex flex-col justify-between">
            <div>
              <div className="mb-3">
                <span className="font-['JetBrains_Mono'] text-xs text-[#ffb77f] uppercase tracking-widest font-semibold block mb-1">
                  {product.category === 'kit' ? 'Circadian System Concept' : `${product.category.toUpperCase()} Formulation Target`}
                </span>
                <h3 className="font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-[#e5e1e4]">
                  {product.name}
                </h3>
                <p className="font-['Manrope'] text-xs md:text-sm text-[#e4beb3]/80 mt-1">
                  {product.subtitle}
                </p>
              </div>

              {/* Target Price Preview */}
              <div className="flex flex-wrap items-baseline gap-2 mb-4">
                <span className="font-['Space_Grotesk'] text-2xl font-bold text-[#ff5a1f]">
                  ${currentPrice.toFixed(2)}
                </span>
                <span className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-wider text-[#8d90a5]">
                  Target MSRP
                </span>
                {product.originalPrice && !isSubscription && (
                  <span className="text-[#8d90a5] font-['Manrope'] text-sm line-through">
                    ${product.originalPrice}
                  </span>
                )}
                {isSubscription && (
                  <span className="font-['JetBrains_Mono'] text-xs text-[#ffb77f] font-semibold">
                    (Planned 15% autoship target)
                  </span>
                )}
              </div>

              {/* Tabs */}
              <div className="flex border-b border-[#282a36] mb-4 gap-4 text-xs font-['JetBrains_Mono']">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`pb-2 uppercase font-semibold cursor-pointer border-b-2 transition-colors ${
                    activeTab === 'overview'
                      ? 'border-[#ff5a1f] text-[#ff5a1f]'
                      : 'border-transparent text-[#8d90a5] hover:text-[#e5e1e4]'
                  }`}
                >
                  Target Overview
                </button>
                <button
                  onClick={() => setActiveTab('ingredients')}
                  className={`pb-2 uppercase font-semibold cursor-pointer border-b-2 transition-colors ${
                    activeTab === 'ingredients'
                      ? 'border-[#ff5a1f] text-[#ff5a1f]'
                      : 'border-transparent text-[#8d90a5] hover:text-[#e5e1e4]'
                  }`}
                >
                  Target Actives ({product.keyIngredients.length})
                </button>
                <button
                  onClick={() => setActiveTab('protocol')}
                  className={`pb-2 uppercase font-semibold cursor-pointer border-b-2 transition-colors ${
                    activeTab === 'protocol'
                      ? 'border-[#ff5a1f] text-[#ff5a1f]'
                      : 'border-transparent text-[#8d90a5] hover:text-[#e5e1e4]'
                  }`}
                >
                  Target Protocol
                </button>
              </div>

              {/* Tab Content */}
              <div className="min-h-[140px] mb-6">
                {activeTab === 'overview' && (
                  <div className="space-y-3">
                    <p className="font-['Manrope'] text-xs md:text-sm text-[#e4beb3]/80 leading-relaxed">
                      {product.description}
                    </p>
                    <ul className="space-y-1.5 font-['Manrope'] text-xs text-[#e5e1e4]">
                      {product.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px] text-[#ffb77f]">track_changes</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === 'ingredients' && (
                  <div className="space-y-2 font-['Manrope'] text-xs">
                    {product.keyIngredients.map((ing, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-[#1c1b1d] border border-[#282a36]">
                        <div className="flex justify-between font-['Space_Grotesk'] font-bold text-[#e5e1e4]">
                          <span>{ing.name}</span>
                          <span className="font-mono text-[#ffb59e]">{ing.dosage}</span>
                        </div>
                        <div className="text-[#8d90a5] text-[11px] mt-0.5">{ing.benefit}</div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'protocol' && (
                  <div className="space-y-3 font-['Manrope'] text-xs text-[#e4beb3]/80">
                    <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36]">
                      <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] uppercase block mb-1 font-semibold">
                        Planned Usage Direction (Closed Alpha / Beta)
                      </span>
                      <p>{product.usageProtocol}</p>
                    </div>
                    <p className="text-[11px] text-[#8d90a5]">
                      Note: Per published oral spray pharmacokinetics (McCarthy et al., 2025), oral caffeine mist is swallowed normally and tracks standard oral timing (~90 min peak); the goal of metered actuation is repeatable 10 mg dose control without liquid bulk or sugar. All specifications remain subject to closed alpha/beta lab validation.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Draft Queue Preview Options */}
            <div className="pt-4 border-t border-[#282a36] space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsSubscription(false)}
                  className={`p-2.5 rounded-lg border text-xs font-['JetBrains_Mono'] text-left cursor-pointer transition-all ${
                    !isSubscription
                      ? 'bg-[#1c1b1d] border-[#ff5a1f] text-[#e5e1e4]'
                      : 'bg-[#121318] border-[#282a36] text-[#8d90a5]'
                  }`}
                >
                  <div className="font-bold">Target Single</div>
                  <div className="text-[10px] text-[#8d90a5]">${product.price.toFixed(2)} est.</div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSubscription(true)}
                  className={`p-2.5 rounded-lg border text-xs font-['JetBrains_Mono'] text-left cursor-pointer transition-all ${
                    isSubscription
                      ? 'bg-[#1c1b1d] border-[#ff5a1f] text-[#e5e1e4]'
                      : 'bg-[#121318] border-[#282a36] text-[#8d90a5]'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>Planned Autoship</span>
                    <span className="text-[#ff5a1f] text-[10px]">-15% GOAL</span>
                  </div>
                  <div className="text-[10px] text-[#ffb77f]">${(product.price * 0.85).toFixed(2)} est. / 45d</div>
                </button>
              </div>

              {/* Quantity + Save to Draft Queue Button */}
              <div className="flex gap-3">
                <div className="flex items-center border border-[#282a36] rounded-lg bg-[#1c1b1d] px-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1 text-sm text-[#8d90a5] hover:text-white cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3 font-['JetBrains_Mono'] text-xs text-[#e5e1e4] font-bold">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-1 text-sm text-[#8d90a5] hover:text-white cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAdd}
                  className="flex-1 py-3 rounded-lg bg-gradient-to-r from-[#ff5a1f] to-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">bookmark_add</span>
                  <span>Save to Draft Queue — ${(currentPrice * quantity).toFixed(2)} est.</span>
                </button>
              </div>
              <p className="font-['JetBrains_Mono'] text-[10px] text-[#8d90a5] text-center">
                Closed Alpha / Beta Only — Public checkout is currently disabled.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
