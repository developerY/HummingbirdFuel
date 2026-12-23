import { useState, useEffect } from 'react';
import { CartItem, Product } from './types';
import { PRODUCTS } from './data/products';
import { RouteState, parseRoute, updateHash } from './utils/router';
import { Navbar } from './components/Navbar';
import { Breadcrumbs } from './components/Breadcrumbs';
import { CommandPalette } from './components/CommandPalette';
import { Hero } from './components/Hero';
import { ThreePillarsSection } from './components/ThreePillarsSection';
import { IntroVideoSection } from './components/IntroVideoSection';
import { MicrodoseCalculator } from './components/MicrodoseCalculator';
import { CircadianProtocol } from './components/CircadianProtocol';
import { DeliveryPhysics } from './components/DeliveryPhysics';
import { Testimonials } from './components/Testimonials';
import { ContactSection } from './components/ContactSection';
import { FinalBanner } from './components/FinalBanner';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProductModal } from './components/ProductModal';
import { SprayDemoModal } from './components/SprayDemoModal';
import { ScienceScreen } from './components/ScienceScreen';
import { CyberPhysicalScreen } from './components/CyberPhysicalScreen';
import { StoreScreen } from './components/StoreScreen';
import { ContactScreen } from './components/ContactScreen';
import { ProfileDrawer } from './components/ProfileDrawer';

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseRoute());
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSprayDemoOpen, setIsSprayDemoOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 2800);
  };

  // Synchronize route with browser URL hash & history
  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseRoute();
      setRoute(parsed);
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);

    // Initial check on load
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, []);

  // Keyboard shortcut for Command Palette (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavigateRoute = (newRoute: RouteState) => {
    setRoute(newRoute);
    updateHash(newRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, isSubscription: boolean = false, quantity: number = 1) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.isSubscription === isSubscription
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [...prev, { product, quantity, isSubscription }];
    });

    showToast(`Added ${product.name} to cart`);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCartItems((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null);
    });
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleCheckout = () => {
    showToast('Checkout is disabled — products are currently in closed alpha/beta testing only.');
  };

  const handleOrderComplete = () => {
    setCartItems([]);
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#131315] text-[#e5e1e4] flex flex-col font-['Manrope'] selection:bg-[#ff5a1f] selection:text-[#541400]">
      {/* Sticky Glassmorphic Navbar with Distinct Sub-Menus & Command Palette */}
      <Navbar
        currentRoute={route}
        onNavigateRoute={handleNavigateRoute}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onShowToast={showToast}
      />

      {/* Subpage Breadcrumbs & Shareable Deep Link Bar */}
      <Breadcrumbs
        currentRoute={route}
        onNavigate={handleNavigateRoute}
        onShowToast={showToast}
      />

      {/* Main Content Area */}
      <main className={`flex-1 ${route.screen === 'home' ? 'pt-20' : 'pt-0'}`}>
        {route.screen === 'home' && (
          <>
            <Hero
              onOrderClick={() => {
                handleNavigateRoute({ screen: 'store', subpage: 'all' });
              }}
              onExploreScienceClick={() => {
                handleNavigateRoute({ screen: 'science' });
              }}
              onSimulateSpray={() => setIsSprayDemoOpen(true)}
            />

            <ThreePillarsSection
              onNavigateCyberPhysical={(subtab) => {
                handleNavigateRoute({ screen: 'cyberphysical', subtab });
              }}
            />

            <MicrodoseCalculator onSimulateSpray={() => setIsSprayDemoOpen(true)} />

            <CircadianProtocol onLearnMore={() => handleNavigateRoute({ screen: 'science' })} />

            <DeliveryPhysics />

            <Testimonials />

            <ContactSection />

            <FinalBanner
              onGetStarted={() => {
                handleNavigateRoute({ screen: 'store', subpage: 'all' });
              }}
              onTalkToBiohacker={() => {
                handleNavigateRoute({ screen: 'contact' });
              }}
            />
          </>
        )}

        {/* Dedicated Science Page (Sublingual Cellular Delivery) */}
        {(route.screen === 'science' || route.screen === 'fuel') && (
          <>
            <ScienceScreen
              onOrderClick={() => {
                handleNavigateRoute({ screen: 'store', subpage: 'all' });
              }}
              onSimulateSpray={() => setIsSprayDemoOpen(true)}
              onNavigateToCyberPhysical={() => {
                handleNavigateRoute({ screen: 'cyberphysical', subtab: 'overview' });
              }}
              onShowToast={showToast}
            />
            <MicrodoseCalculator onSimulateSpray={() => setIsSprayDemoOpen(true)} />
            <CircadianProtocol onLearnMore={() => {}} />
            <DeliveryPhysics />
            <FinalBanner
              onGetStarted={() => handleNavigateRoute({ screen: 'store', subpage: 'all' })}
              onTalkToBiohacker={() => handleNavigateRoute({ screen: 'contact' })}
            />
          </>
        )}

        {/* Dedicated Cyber-Physical Systems & Clinical Explorer Page */}
        {route.screen === 'cyberphysical' && (
          <>
            <CyberPhysicalScreen
              activeSubtab={route.subtab || 'overview'}
              onNavigateSubtab={(subtab) => {
                handleNavigateRoute({ screen: 'cyberphysical', subtab });
              }}
              onOrderClick={() => {
                handleNavigateRoute({ screen: 'store', subpage: 'all' });
              }}
              onSimulateSpray={() => setIsSprayDemoOpen(true)}
              onNavigateToScience={() => {
                handleNavigateRoute({ screen: 'science' });
              }}
              onShowToast={showToast}
            />
            <FinalBanner
              onGetStarted={() => handleNavigateRoute({ screen: 'store', subpage: 'all' })}
              onTalkToBiohacker={() => handleNavigateRoute({ screen: 'contact' })}
            />
          </>
        )}

        {/* Dedicated Store Page */}
        {route.screen === 'store' && (
          <>
            <StoreScreen
              products={PRODUCTS}
              onAddToCart={(p, isSub, qty) => handleAddToCart(p, isSub, qty || 1)}
              onViewProduct={(p) => setSelectedProduct(p)}
              activeSubpage={route.subpage}
              onNavigateSubpage={(subpage) => {
                handleNavigateRoute({ screen: 'store', subpage });
              }}
              onShowToast={showToast}
            />
            <Testimonials />
            <FinalBanner
              onGetStarted={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              onTalkToBiohacker={() => handleNavigateRoute({ screen: 'contact' })}
            />
          </>
        )}

        {/* Dedicated Contact Page */}
        {route.screen === 'contact' && (
          <>
            <ContactScreen />
            <FinalBanner
              onGetStarted={() => handleNavigateRoute({ screen: 'store', subpage: 'all' })}
              onTalkToBiohacker={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            />
            <IntroVideoSection
              onOrderClick={() => {
                handleNavigateRoute({ screen: 'store', subpage: 'all' });
              }}
              onExploreScienceClick={() => {
                handleNavigateRoute({ screen: 'science' });
              }}
            />
          </>
        )}
      </main>

      {/* Global Footer */}
      <Footer
        onNavigate={(screen) => {
          handleNavigateRoute({ screen });
        }}
        onOpenPrivacy={() => setLegalModal('privacy')}
        onOpenTerms={() => setLegalModal('terms')}
      />

      {/* Command Palette (⌘K) Spotlight Quick Navigator */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectDestination={handleNavigateRoute}
        onShowToast={showToast}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
      />

      {/* Precision Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        onOrderComplete={handleOrderComplete}
      />

      {/* Product Detail & CoA Inspection Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Interactive Aerosol Simulation Modal */}
      <SprayDemoModal
        isOpen={isSprayDemoOpen}
        onClose={() => setIsSprayDemoOpen(false)}
      />

      {/* Biohacker Telemetry Profile Drawer */}
      <ProfileDrawer
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        onNavigateToStore={() => {
          handleNavigateRoute({ screen: 'store', subpage: 'all' });
        }}
      />

      {/* Privacy Policy & Terms of Service Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setLegalModal(null)}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#121318] border border-[#282a36] rounded-2xl shadow-2xl p-6 md:p-8 z-10">
            <div className="flex items-center justify-between pb-4 border-b border-[#282a36] mb-5">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ff5a1f] text-[22px]">
                  {legalModal === 'privacy' ? 'privacy_tip' : 'gavel'}
                </span>
                <h2 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4]">
                  {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="text-[#8d90a5] hover:text-[#e5e1e4] p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {legalModal === 'privacy' ? (
              <div className="space-y-4 font-['Manrope'] text-sm text-[#e4beb3]/85 leading-relaxed">
                <p>
                  <strong className="text-[#e5e1e4]">1. Offline-First Mobile App (Android &amp; Wear OS):</strong>{' '}
                  GoSwift / Hummingbird Fuel (<code className="font-['JetBrains_Mono'] text-xs text-[#ffb59e]">com.zoewave.probase.goswift</code>) stores intake logs, ceilings, and preferences locally on your device using Room and DataStore. No cloud account is required in V1.
                </p>
                <p>
                  <strong className="text-[#e5e1e4]">2. Health Connect &amp; Privacy Wall:</strong>{' '}
                  When you grant optional Android Health Connect permissions, data is read locally within a 30-day foreground window, excluded from automatic cloud backup, and strictly isolated from any AI advisory service.
                </p>
                <p>
                  <strong className="text-[#e5e1e4]">3. Website Inquiries &amp; Updates:</strong>{' '}
                  When you submit a contact inquiry or early-access update request on this website, your name, email address, and message are transmitted solely to respond to your inquiry or share requested project updates. We do not sell personal data to third parties.
                </p>
                <p>
                  <strong className="text-[#e5e1e4]">4. Worldwide Virtual Operations:</strong>{' '}
                  Hummingbird Fuel operates as a worldwide virtual organization. For privacy questions or data deletion requests, contact us via the Contact page.
                </p>
              </div>
            ) : (
              <div className="space-y-4 font-['Manrope'] text-sm text-[#e4beb3]/85 leading-relaxed">
                <p>
                  <strong className="text-[#e5e1e4]">1. Non-Medical Personal Wellness Estimator:</strong>{' '}
                  Our Android &amp; Wear OS application and website simulators provide personal wellness estimates for informational purposes only. They are not medical devices and do not provide medical advice, diagnosis, or treatment.
                </p>
                <p>
                  <strong className="text-[#e5e1e4]">2. Closed Alpha / Beta Lab Formulations:</strong>{' '}
                  All physical spray products, bundles, refills, and hardware accessories displayed in the Store are currently in closed alpha/beta lab development. Target specifications, pricing estimates, and planned QA benchmarks are subject to change, and products are not yet available for general public purchase.
                </p>
                <p>
                  <strong className="text-[#e5e1e4]">3. Live vs. Roadmap &amp; Experimental Features:</strong>{' '}
                  Features marked <em>LIVE IN V1</em> reflect current Android &amp; Wear OS functionality. Items marked <em>ROADMAP</em> or <em>EXPERIMENTAL WORK IN PROGRESS</em> describe planned research and engineering goals and are not guarantees of future delivery.
                </p>
                <p>
                  <strong className="text-[#e5e1e4]">4. Virtual Company Notice:</strong>{' '}
                  Hummingbird Fuel is a worldwide virtual company with no public storefronts or walk-in laboratories.
                </p>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-[#282a36] flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-6 py-2.5 rounded-lg bg-[#ff5a1f] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs uppercase tracking-wider hover:bg-[#ff8a00] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#1c1b1d] border border-[#ff5a1f]/60 shadow-[0_0_20px_rgba(255,90,31,0.25)] flex items-center gap-2.5 animate-fadeIn">
          <span className="material-symbols-outlined text-[#ff5a1f] text-[20px]">check_circle</span>
          <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] font-medium">
            {toastMessage}
          </span>
        </div>
      )}
    </div>
  );
}
