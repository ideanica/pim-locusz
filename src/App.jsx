import { useEffect, useMemo, useState } from 'react';
import { authClient } from './lib/auth-client.js';
import './styles.css';
import cloudTopImg from './assets/cloud-top-left.webp';
import cloudMainImg from './assets/cloud-main.webp';
import cloudBottomLeftImg from './assets/cloud-bottom-left.webp';
import cloudBottomRightImg from './assets/cloud-bottom-right.webp';
import { ShopArt } from './illustrations';
import { CartIcon, ChevronIcon, SunIcon, GridIcon, HeartIcon, ListIcon, MoonIcon, SearchIcon, SparkleFour, StarFive, CategoryAllIcon, GamepadIcon, PhoneCreditIcon, StreamingIcon, EducationIcon, EditingIcon, DesignIcon, MusicIcon, WalletIcon, MoreCategoryIcon, GearIcon, ArrowRightIcon, ArrowLeftIcon, ExternalLinkIcon, WhatsAppIcon, XIcon, PlusIcon, CloseIcon } from './icons';

const getImageSrc = (url) => {
  if (!url) return '';
  const match = url.match(/(?:drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=|thumbnail\?id=))([a-zA-Z0-9_-]+)/);
  return match ? `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1600` : url;
};
const normalizeStockStatus = (value) => {
  if (value === 'Ready Stock' || value === 'Tersedia' || !value) return 'Tersedia';
  if (value === 'Stok Terbatas' || value === 'Terbatas') return 'Terbatas';
  if (value === 'Habis') return 'Habis';
  return 'Tersedia';
};
const rupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const staticCategories = [
  { id: 'game', label: 'Game', Icon: GamepadIcon },
  { id: 'streaming', label: 'Streaming', Icon: StreamingIcon },
  { id: 'edukasi', label: 'Edukasi', Icon: EducationIcon },
  { id: 'editing', label: 'Editing', Icon: EditingIcon },
  { id: 'desain', label: 'Desain', Icon: DesignIcon },
  { id: 'musik', label: 'Musik', Icon: MusicIcon },
  { id: 'pulsa', label: 'Pulsa', Icon: PhoneCreditIcon },
  { id: 'e-wallet', label: 'E-Wallet', Icon: WalletIcon },
  { id: 'lainnya', label: 'Lainnya', Icon: MoreCategoryIcon },
];
const normalizeCategoryId = (value) => {
  const normalized = String(value || '').trim().toLowerCase();
  if (normalized === 'pulsa & data' || normalized === 'pulsa/data') return 'pulsa';
  return staticCategories.some((category) => category.id === normalized) ? normalized : 'lainnya';
};


function LoadingScreen({ assets, ready = true, onComplete }) {
  const [isNight, setIsNight] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => setIsNight((current) => !current), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timers = [];
    const startedAt = Date.now();
    const sources = [...new Set(assets.filter((source) => typeof source === 'string' && source.trim()))];
    const totalSteps = sources.length + 2;
    let completedSteps = 0;

    const markLoaded = () => {
      completedSteps += 1;
      if (!cancelled) setProgress(Math.min(92, Math.round((completedSteps / totalSteps) * 92)));
    };

    const imagePromises = sources.map((source) => new Promise((resolve) => {
      const image = new window.Image();
      let settled = false;
      let timeoutId;
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeoutId);
        image.onload = null;
        image.onerror = null;
        markLoaded();
        resolve();
      };
      image.onload = finish;
      image.onerror = finish;
      timeoutId = window.setTimeout(finish, 5200);
      timers.push(timeoutId);
      image.src = source;
      if (image.complete) finish();
    }));

    const fontPromise = (document.fonts?.ready || Promise.resolve()).then(markLoaded).catch(markLoaded);
    const paintPromise = new Promise((resolve) => {
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        markLoaded();
        resolve();
      }));
    });

    Promise.all([...imagePromises, fontPromise, paintPromise]).then(() => {
      if (cancelled) return;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const minimumDuration = reducedMotion ? 800 : 4000;
      const remaining = Math.max(0, minimumDuration - (Date.now() - startedAt));
      const finishTimer = window.setTimeout(() => {
        if (cancelled) return;
        setProgress(100);
        const fadeTimer = window.setTimeout(() => {
          if (!cancelled) setIsLeaving(true);
        }, reducedMotion ? 40 : 320);
        timers.push(fadeTimer);
      }, remaining);
      timers.push(finishTimer);
    });

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [assets]);

  useEffect(() => {
    if (!isLeaving || !ready) return undefined;
    const timer = window.setTimeout(onComplete, 750);
    return () => window.clearTimeout(timer);
  }, [isLeaving, ready, onComplete]);

  const segments = Array.from({ length: 18 }, (_, index) => index < Math.ceil((progress / 100) * 18));

  return (
    <div
      className={'loading-screen' + (isNight ? ' is-night' : '') + (isLeaving ? ' is-leaving' : '')}
      role="status"
      aria-live="polite"
      aria-label="Loading toko"
    >
      <div className="loader-stars" aria-hidden="true">
        <SparkleFour color="currentColor" outline="currentColor" className="loader-star star-one" />
        <SparkleFour color="currentColor" outline="currentColor" className="loader-star star-two" />
        <SparkleFour color="currentColor" outline="currentColor" className="loader-star star-three" />
        <SparkleFour color="currentColor" outline="currentColor" className="loader-star star-four" />
        <i className="loader-star star-five">·</i>
        <i className="loader-star star-six">·</i>
      </div>
      <div className="loader-content">
        <div className="loader-brand">loading toko</div>
        <div className="loader-scene" aria-hidden="true">
          <img className="loader-cloud loader-cloud-left" src={cloudMainImg} alt="" />
          <img className="loader-cloud loader-cloud-right" src={cloudMainImg} alt="" />
          <div className={'loader-celestial ' + (isNight ? 'moon' : 'sun')}>
            {isNight ? (
              <svg viewBox="0 0 64 64" className="celestial-icon" fill="none" aria-hidden="true">
                <path d="M46.9 39.7A21.4 21.4 0 0 1 24.3 17.1a20.7 20.7 0 1 0 22.6 22.6Z" fill="currentColor" />
                <path d="m45 10 1.7 4.3L51 16l-4.3 1.7L45 22l-1.7-4.3L39 16l4.3-1.7L45 10Z" fill="#fff3b0" />
              </svg>
            ) : (
              <svg viewBox="0 0 64 64" className="celestial-icon" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="12.5" fill="currentColor" />
                <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
                  <path d="M32 5v7M32 52v7M5 32h7M52 32h7M12.9 12.9l5 5M46.1 46.1l5 5M51.1 12.9l-5 5M17.9 46.1l-5 5" />
                </g>
              </svg>
            )}
          </div>
        </div>
        <div className="loader-message">
          <p>tunggu sebentar toko sedang disiapkan untukmu🎀🫶</p>
        </div>
        <div className="loader-meter">
          <div className="loader-meter-label">
            <span>LOADING</span>
            <b>{progress}%</b>
          </div>
          <div className="loader-meter-track" aria-hidden="true">
            {segments.map((filled, index) => <i key={index} className={filled ? 'filled' : ''} />)}
          </div>
        </div>
        </div>
    </div>
  );
}



async function prepareTestimonialPhoto(file) {
  if (!file) return '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Gunakan foto JPG, PNG, atau WEBP.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Ukuran foto maksimal 5 MB.');
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new window.Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Foto tidak dapat dibaca.'));
      element.src = objectUrl;
    });
    const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Browser tidak mendukung pemrosesan foto.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    let dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    let byteLength = Math.ceil((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);
    if (byteLength > 700 * 1024) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.62);
      byteLength = Math.ceil((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);
    }
    if (byteLength > 700 * 1024) throw new Error('Foto terlalu besar setelah dikompres. Pilih foto lain.');
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function App() {
  const [query, setQuery] = useState('');
  const { data: authSession, isPending: authPending } = authClient.useSession();
  const [adminAccess, setAdminAccess] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [products, setProducts] = useState([]);
  const [slides, setSlides] = useState([]);
  const [adminWhatsApp, setAdminWhatsApp] = useState('6281234567890');
  const [whatsappHandle, setWhatsappHandle] = useState('+62 812-3456-7890');
  const [xUrl, setXUrl] = useState('https://x.com/locusz');
  const [dataLoading, setDataLoading] = useState(true);
  const [productSaving, setProductSaving] = useState(false);
  const [slideSaving, setSlideSaving] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [accountName, setAccountName] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [accountSaving, setAccountSaving] = useState(false);
  const [adminTab,setAdminTab]=useState('products');
  const [testimonials, setTestimonials] = useState([]);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [adminTestimonials, setAdminTestimonials] = useState([]);
  const [testimonialsLoading, setTestimonialsLoading] = useState(true);
  const [testimonialAdminLoading, setTestimonialAdminLoading] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [testimonialSaving, setTestimonialSaving] = useState(false);
  const [selectedCategory,setSelectedCategory]=useState('all');
  const [showGuideModal,setShowGuideModal]=useState(false);
  const [categoryVisibility,setCategoryVisibility]=useState(()=>{
    try {
      const saved=JSON.parse(localStorage.getItem('locusz-category-visibility')||'null');
      return Object.fromEntries(staticCategories.map(({id})=>[id,saved?.[id]!==false]));
    } catch {
      return Object.fromEntries(staticCategories.map(({id})=>[id,true]));
    }
  });
  const [editingProduct,setEditingProduct]=useState(null);
  const [editingSlide,setEditingSlide]=useState(0);
  const [view, setView] = useState('grid');
  const [theme, setTheme] = useState(() => localStorage.getItem('pim-locusz-theme') || 'light');
  const [slide, setSlide] = useState(0);
  const [cart, setCart] = useState({});
  const [toast, setToast] = useState('');
  const [page, setPage] = useState('home');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [checkoutMode, setCheckoutMode] = useState('choice');
  const [optionProduct, setOptionProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState('1 bulan');
  const [showInitialLoader, setShowInitialLoader] = useState(true);
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (!hash) return;
      if (hash === 'login') setPage('login');
      else if (hash === 'admin') setPage(adminAccess && authSession?.user ? 'admin' : 'login');
    };
    window.addEventListener('hashchange', syncFromHash);
    syncFromHash();
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [adminAccess, authSession?.user?.id]);
  const loadingAssets = useMemo(() => [cloudTopImg, cloudMainImg, cloudBottomLeftImg, cloudBottomRightImg], []);

  useEffect(() => { localStorage.setItem('locusz-category-visibility',JSON.stringify(categoryVisibility)); },[categoryVisibility]);
  useEffect(() => {
    if (!authSession?.user?.id) return undefined;
    let active = true;
    fetch('/api/admin/session', { credentials: 'include' })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => { if (active) setAdminAccess(Boolean(result?.authenticated)); })
      .catch(() => { if (active) setAdminAccess(false); });
    return () => { active = false; };
  }, [authSession?.user?.id]);
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/products', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ products: [] })),
      fetch('/api/slides', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ slides: [] })),
      fetch('/api/settings', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ settings: null })),
    ]).then(([productsResult, slidesResult, settingsResult]) => {
      if (!active) return;
      if (Array.isArray(productsResult?.products)) setProducts(productsResult.products);
      if (Array.isArray(slidesResult?.slides)) setSlides(slidesResult.slides);
      if (settingsResult?.settings) {
        setAdminWhatsApp(settingsResult.settings.adminWhatsApp || '6281234567890');
        setWhatsappHandle(settingsResult.settings.whatsappHandle || '+62 812-3456-7890');
        setXUrl(settingsResult.settings.xUrl || 'https://x.com/locusz');
      }
    }).finally(() => {
      if (active) setDataLoading(false);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (showInitialLoader) return;
    const elements = Array.from(document.querySelectorAll('.reveal'));
    if (!elements.length) return;
    const pending = new Set(elements.filter((element) => !element.classList.contains('is-visible')));
    const STEP = 70;
    const showInOrder = (list) => {
      const ordered = list
        .filter((element) => pending.has(element))
        .sort((a, b) => elements.indexOf(a) - elements.indexOf(b));
      ordered.forEach((element, index) => {
        pending.delete(element);
        element.style.setProperty('--reveal-delay', `${index * STEP}ms`);
        element.classList.add('is-visible');
        observer.unobserve(element);
      });
    };
    const observer = new IntersectionObserver((entries) => {
      showInOrder(entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target));
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    pending.forEach((element) => observer.observe(element));
    const revealVisible = () => {
      showInOrder(elements.filter((element) => element.getBoundingClientRect().top < window.innerHeight * 0.92));
    };
    requestAnimationFrame(revealVisible);
    return () => observer.disconnect();
  }, [page, showInitialLoader, products.length, slides.length, query, selectedCategory]);
  useEffect(() => {
    let active = true;
    fetch('/api/testimonials', { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error('Testimoni belum dapat dimuat.');
        return response.json();
      })
      .then((result) => {
        if (active) setTestimonials(Array.isArray(result?.testimonials) ? result.testimonials : []);
      })
      .catch(() => {
        if (active) setTestimonials([]);
      })
      .finally(() => {
        if (active) setTestimonialsLoading(false);
      });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (page !== 'admin' || adminTab !== 'testimonials' || !adminAccess) return undefined;
    let active = true;
    const loadingTimer = window.setTimeout(() => {
      if (active) setTestimonialAdminLoading(true);
    }, 0);
    fetch('/api/testimonials?admin=1', { credentials: 'include', cache: 'no-store' })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Daftar testimoni admin gagal dimuat.');
        return result;
      })
      .then((result) => {
        if (active) setAdminTestimonials(Array.isArray(result?.testimonials) ? result.testimonials : []);
      })
      .catch((error) => {
        if (active) setToast(error.message || 'Daftar testimoni admin gagal dimuat.');
      })
      .finally(() => {
        window.clearTimeout(loadingTimer);
        if (active) setTestimonialAdminLoading(false);
      });
    return () => {
      active = false;
      window.clearTimeout(loadingTimer);
    };
  }, [page, adminTab, adminAccess]);
  useEffect(() => {
    localStorage.setItem('pim-locusz-theme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (page !== 'home') return;
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [page, slides.length]);

  const cartItems = useMemo(() => Object.entries(cart).filter(([,qty])=>qty>0).map(([key,qty])=>{ const [productId,variant]=key.split('|'); const p=products.find(x=>x.id===Number(productId)); const price=p?.variants?.find(v=>v.label===variant)?.price ?? p?.price ?? 0; return {...p,cartKey:key,variant,price,qty}; }).filter(p=>p.id), [cart, products]);
  const totalQty = cartItems.reduce((sum, p) => sum + p.qty, 0);
  const subtotal = cartItems.reduce((sum, p) => sum + p.price * p.qty, 0);
  const shipping = subtotal >= 150000 ? 0 : subtotal > 0 ? 12000 : 0;
  const total = subtotal + shipping;
  const visibleProducts = useMemo(() => products.filter((product) => {
    const categoryId = normalizeCategoryId(product.category);
    const matchesCategory = selectedCategory === 'all' || categoryId === selectedCategory;
    const categoryIsEnabled = categoryVisibility[categoryId] !== false;
    return matchesCategory && categoryIsEnabled && product.name.toLowerCase().includes(query.trim().toLowerCase());
  }), [products, query, selectedCategory, categoryVisibility]);
  const getStartingPrice = (product) => {
    const variantPrices = Array.isArray(product.variants)
      ? product.variants.map((variant) => Number(variant.price)).filter((price) => Number.isFinite(price) && price >= 0)
      : [];
    return variantPrices.length ? Math.min(...variantPrices) : Number(product.price) || 0;
  };
  const openProductOptions = (product) => { setOptionProduct(product); setSelectedVariant(product.variants?.[0]?.label || '1 bulan'); };
  const addSelectedToCart = () => { if(!optionProduct)return; const key=optionProduct.id+'|'+selectedVariant; setCart(old=>({...old,[key]:(old[key]||0)+1})); setToast(optionProduct.name+' · '+selectedVariant+' ditambahkan'); setOptionProduct(null); };
  const changeQty = (key, delta) => setCart(old => { const next = (old[key] || 0) + delta; if (next <= 0) { const copy = { ...old }; delete copy[key]; return copy; } return { ...old, [key]: next }; });
  const saveProduct = async () => {
    if (!editingProduct) return;
    const product = editingProduct;
    const payload = {
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      soldCount: product.soldCount,
      stockStatus: product.stockStatus,
      variants: product.variants,
    };
    const exists = products.some((item) => item.id === product.id);
    setProductSaving(true);
    try {
      const response = await fetch('/api/products', {
        method: exists ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exists ? { id: product.id, ...payload } : payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Produk gagal disimpan.');
      const saved = result.product;
      setProducts((old) => exists
        ? old.map((item) => (item.id === saved.id ? saved : item))
        : [...old, saved]);
      setEditingProduct(null);
      setToast('Pricelist tersimpan');
    } catch (error) {
      setToast(error.message || 'Produk gagal disimpan.');
    } finally {
      setProductSaving(false);
    }
  };
  const deleteProduct = async (id) => {
    if (!window.confirm('Hapus produk ini secara permanen?')) return;
    try {
      const response = await fetch('/api/products', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Produk gagal dihapus.');
      setProducts((old) => old.filter((item) => item.id !== id));
      setToast('Produk berhasil dihapus');
    } catch (error) {
      setToast(error.message || 'Produk gagal dihapus.');
    }
  };
  const addSlide = async () => {
    try {
      const response = await fetch('/api/slides', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Banner Promo', caption: 'Promo spesial Locusz', image: '', tone: 'lavender' }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Banner gagal ditambahkan.');
      setSlides((old) => [...old, result.slide]);
      setEditingSlide(slides.length);
      setToast('Banner ditambahkan');
    } catch (error) {
      setToast(error.message || 'Banner gagal ditambahkan.');
    }
  };
  const deleteSlide = async (index) => {
    const slide = slides[index];
    if (!slide) return;
    if (!window.confirm('Hapus banner ini secara permanen?')) return;
    try {
      const response = await fetch('/api/slides', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: slide.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Banner gagal dihapus.');
      setSlides((old) => old.filter((_, i) => i !== index));
      setEditingSlide(0);
      setToast('Banner berhasil dihapus');
    } catch (error) {
      setToast(error.message || 'Banner gagal dihapus.');
    }
  };
  const saveSlide = async () => {
    const slide = slides[editingSlide];
    if (!slide) return;
    setSlideSaving(true);
    try {
      const response = await fetch('/api/slides', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: slide.id, title: slide.title, caption: slide.caption, image: slide.image, tone: slide.tone, adminTitle: slide.adminTitle }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Banner gagal disimpan.');
      setSlides((old) => old.map((item, i) => (i === editingSlide ? result.slide : item)));
      setToast('Carousel tersimpan');
    } catch (error) {
      setToast(error.message || 'Banner gagal disimpan.');
    } finally {
      setSlideSaving(false);
    }
  };
  const saveSettings = async () => {
    setSettingsSaving(true);
    try {
      const response = await fetch('/api/settings', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminWhatsApp, whatsappHandle, xUrl }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Pengaturan gagal disimpan.');
      if (result.settings) {
        setAdminWhatsApp(result.settings.adminWhatsApp);
        setWhatsappHandle(result.settings.whatsappHandle);
        setXUrl(result.settings.xUrl);
      }
      setToast('Kontak tersimpan');
    } catch (error) {
      setToast(error.message || 'Pengaturan gagal disimpan.');
    } finally {
      setSettingsSaving(false);
    }
  };
  const goSlide = (index) => setSlide((index + slides.length) % slides.length);
  const goHome = () => { setPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goTestimonials = () => { setPage('testimonials'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goAdmin=()=>{if(adminAccess && authSession?.user){setPage('admin');window.location.hash='admin';}else if(authSession?.user){setToast('Akun ini tidak memiliki akses admin');}else{setLoginError('');setPage('login');window.location.hash='login';}window.scrollTo({top:0,behavior:'smooth'});};
  const handleAdminLogin = async (event) => {
    event.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    try {
      const result = await authClient.signIn.email({ email: loginEmail.trim().toLowerCase(), password: loginPassword, rememberMe: true });
      if (result.error) throw new Error(result.error.message || result.error.code || 'Email atau password tidak sesuai.');
      const response = await fetch('/api/admin/session', { credentials: 'include' });
      if (!response.ok) {
        await authClient.signOut();
        throw new Error(response.status === 403 ? 'Akun ini bukan akun administrator.' : 'Sesi login belum dapat diverifikasi. Coba lagi.');
      }
      setAdminAccess(true);
      setLoginPassword('');
      setPage('admin');
      window.location.hash = 'admin';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setLoginError(error.message || 'Login gagal. Periksa koneksi dan coba lagi.');
    } finally {
      setLoginBusy(false);
    }
  };
  const handleAdminLogout = async () => {
    await authClient.signOut();
    setAdminAccess(false);
    setPage('home');
    setToast('Berhasil keluar dari akun admin');
  };
  const goCart = () => { setPage('cart'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goCheckout = () => { if (!cartItems.length) return; setCheckoutMode('choice'); setPage('checkout'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleProofUpload = (e) => { const file=e.target.files?.[0]; if(!file)return; setProofFile(file); setProofPreview(URL.createObjectURL(file)); };
  const sendOrderWhatsApp = (e) => { e.preventDefault(); if(!proofFile)return; const lines=['Halo Locusz! Saya ingin konfirmasi pesanan:','',...cartItems.map(p=>`- ${p.name} x${p.qty} = ${rupiah(p.price*p.qty)}`),'',`Subtotal: ${rupiah(subtotal)}`,`Ongkir: ${rupiah(shipping)}`,`TOTAL: ${rupiah(total)}`,'','Metode pembayaran: QRIS','Bukti pembayaran: (akan saya lampirkan di chat ini)']; const message=encodeURIComponent(lines.join('\\n')); window.open(`https://wa.me/${adminWhatsApp}?text=${message}`,'_blank','noopener,noreferrer'); };
  const askAdminWhatsApp = () => { const lines=['Halo Admin Locusz! Saya ingin bertanya mengenai pesanan ini:','',...cartItems.map(p=>`- ${p.name} (${p.variant}) x${p.qty} = ${rupiah(p.price*p.qty)}`),'',`Subtotal: ${rupiah(subtotal)}`,`Ongkir: ${rupiah(shipping)}`,`Estimasi total: ${rupiah(total)}`,'','Apakah produk/paket tersebut masih tersedia? Saya juga ingin bertanya lebih lanjut sebelum melakukan checkout.']; const message=encodeURIComponent(lines.join('\\n')); window.open(`https://wa.me/${adminWhatsApp}?text=${message}`,'_blank','noopener,noreferrer'); };

  const currentTestimonial = testimonials.length ? testimonials[testimonialIndex % testimonials.length] : null;
  const changeTestimonial = (direction) => {
    if (testimonials.length < 2) return;
    setTestimonialIndex((index) => (index + direction + testimonials.length) % testimonials.length);
  };

  const refreshPublicTestimonials = async () => {
    try {
      const response = await fetch('/api/testimonials', { cache: 'no-store' });
      if (!response.ok) throw new Error('Testimoni publik gagal diperbarui.');
      const result = await response.json();
      setTestimonials(Array.isArray(result?.testimonials) ? result.testimonials : []);
      setTestimonialIndex(0);
    } catch (error) {
      setToast(error.message || 'Testimoni publik gagal diperbarui.');
    }
  };
  const handleAdminTestimonialPhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await prepareTestimonialPhoto(file);
      setEditingTestimonial((current) => ({ ...current, photoData: dataUrl, photoPreview: dataUrl, photoChanged: true }));
    } catch (error) {
      setToast(error.message || 'Foto gagal diproses.');
    }
  };
  const saveTestimonial = async () => {
    const name = String(editingTestimonial?.name || '').trim();
    const message = String(editingTestimonial?.message || '').trim();
    const rating = Number(editingTestimonial?.rating);
    const status = editingTestimonial?.status || 'approved';
    if (!name || !message) {
      setToast('Nama dan isi testimoni wajib diisi');
      return;
    }
    if (name.length > 80 || message.length > 300 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      setToast('Periksa kembali nama, isi, atau rating testimoni');
      return;
    }
    setTestimonialSaving(true);
    try {
      const isEditing = editingTestimonial.id != null;
      const payload = { ...(isEditing ? { id: editingTestimonial.id } : {}), name, message, rating, status };
      if (editingTestimonial.photoChanged) payload.photoData = editingTestimonial.photoData || '';
      const response = await fetch('/api/testimonials', {
        method: isEditing ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Testimoni gagal disimpan.');
      setAdminTestimonials((items) => isEditing
        ? items.map((item) => String(item.id) === String(result.testimonial.id) ? result.testimonial : item)
        : [result.testimonial, ...items]);
      setEditingTestimonial(null);
      await refreshPublicTestimonials();
      setToast('Testimoni berhasil disimpan');
    } catch (error) {
      setToast(error.message || 'Testimoni gagal disimpan.');
    } finally {
      setTestimonialSaving(false);
    }
  };
  const changeTestimonialStatus = async (item, status) => {
    try {
      const response = await fetch('/api/testimonials', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, name: item.name, message: item.message, rating: item.rating, status }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Status testimoni gagal diubah.');
      setAdminTestimonials((items) => items.map((current) => String(current.id) === String(item.id) ? result.testimonial : current));
      await refreshPublicTestimonials();
      setToast(status === 'approved' ? 'Testimoni dipublikasikan' : status === 'rejected' ? 'Testimoni ditolak' : 'Testimoni disembunyikan');
    } catch (error) {
      setToast(error.message || 'Status testimoni gagal diubah.');
    }
  };
  const deleteTestimonial = async (id) => {
    if (!window.confirm('Hapus testimoni ini secara permanen?')) return;
    try {
      const response = await fetch('/api/testimonials', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Testimoni gagal dihapus.');
      setAdminTestimonials((items) => items.filter((item) => String(item.id) !== String(id)));
      if (String(editingTestimonial?.id) === String(id)) setEditingTestimonial(null);
      await refreshPublicTestimonials();
      setToast('Testimoni berhasil dihapus');
    } catch (error) {
      setToast(error.message || 'Testimoni gagal dihapus.');
    }
  };


  const Breadcrumb = ({ current }) => <div className="crumb"><button onClick={goHome}>Home</button><span className="crumb-separator"><ChevronIcon /></span><b>{current}</b></div>;
  const Summary = ({ compact = false }) => <aside className={`order-summary ${compact ? 'compact' : ''}`}><h2>Ringkasan pesanan <span><HeartIcon className="inline-heart" /></span></h2><div className="summary-lines"><div><span>Subtotal ({totalQty} item)</span><b>{rupiah(subtotal)}</b></div><div><span>Pengiriman</span><b>{rupiah(shipping)}</b></div></div><div className="summary-total"><span>Total pembayaran</span><strong>{rupiah(total)}</strong></div>{!compact && <p className="summary-note"><HeartIcon className="inline-heart" /> Gratis ongkir untuk pembelian di atas Rp150.000</p>}</aside>;

  return <>
    <main className="app-shell">
    <div className="ambient ambient-one" aria-hidden="true" /><div className="ambient ambient-two" aria-hidden="true" />
    <img className="cloud cloud-top reveal" src={cloudTopImg} alt="" aria-hidden="true" />
    <header className="topbar reveal"><button className="brand-mark brand-button" onClick={goHome}><SparkleFour color="#fff" outline="#c18cf0" /><span>locusz</span></button><div className="top-actions"><button className="icon-btn cart-btn" aria-label="Keranjang" onClick={goCart}><CartIcon className="icon" />{totalQty > 0 && <b>{totalQty}</b>}</button><button className={`theme-toggle ${theme === 'dark' ? 'is-dark' : ''}`} role="switch" aria-checked={theme === 'dark'} aria-label="Toggle dark mode" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}><span className="theme-toggle-track"><span className="theme-toggle-thumb">{theme === 'dark' ? <MoonIcon /> : <SunIcon />}</span></span></button></div></header>
    {page === 'home' && <>
      <section className="hero-section reveal" aria-label="Promo utama"><div className="carousel-stage">{slides.map((item,index) => { const position = index === slide ? 'active' : index === (slide+1)%slides.length ? 'right' : 'left'; return <article key={index} className={`hero-card ${item.tone} ${position}`} aria-hidden={index !== slide}><img className="hero-art" src={getImageSrc(item.image)} alt={item.adminTitle || item.title || 'Banner promo'} /></article>;})}<button className="carousel-arrow prev" aria-label="Banner sebelumnya" onClick={() => goSlide(slide-1)}><ChevronIcon /></button><button className="carousel-arrow next" aria-label="Banner berikutnya" onClick={() => goSlide(slide+1)}><ChevronIcon /></button></div><div className="dots" role="tablist">{slides.map((_,n)=><button key={n} className={slide===n?'dot active':'dot'} onClick={()=>goSlide(n)} aria-label={`Slide ${n+1}`} />)}</div></section>
      <section className="promos reveal" aria-label="Panduan pembelian dan testimoni pelanggan">
        <article className="promo promo-cream promo-guide" role="button" tabIndex={0} onClick={()=>setShowGuideModal(true)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();setShowGuideModal(true);}}} aria-label="Buka panduan pembelian">
          <div className="binder-rings" aria-hidden="true"><i/><i/><i/><i/></div>
          <div className="promo-copy"><span className="promo-kicker">SHOPPING GUIDE</span><h2>Panduan<br/>Pembelian</h2><p>Ketuk untuk melihat langkah pembelian.</p></div>
          <button type="button" className="promo-arrow" onClick={event=>{event.stopPropagation();setShowGuideModal(true);}} aria-label="Buka panduan pembelian"><ChevronIcon/></button>
        </article>
        <article className="promo promo-pink promo-testimonials" aria-label="Testimoni pelanggan">
          <span className="bookmark-tab" aria-hidden="true" />
          {testimonialsLoading ? (
            <div className="promo-copy testimonial-empty">
              <span className="promo-kicker">CUSTOMER STORIES</span>
              <h2>Testimoni<br />Pelanggan</h2>
              <p>Memuat cerita pelanggan...</p>
            </div>
          ) : currentTestimonial ? (
            <div className="testimonial-promo-content">
              <span className="promo-kicker">CUSTOMER STORIES</span>
              <div className="testimonial-stars" aria-label="Rating pelanggan">
                {Array.from({ length: 5 }, (_, index) => {
                  const isFilled = index < (Number(currentTestimonial.rating) || 5);
                  return <StarFive key={index} className="rating-star" color={isFilled ? '#e9a64f' : '#f8eaf3'} outline={isFilled ? '#d28c36' : '#c9a9bf'} />;
                })}
              </div>
              <p className="testimonial-quote">“{currentTestimonial.message}”</p>
              <div className="testimonial-promo-footer">
                <b>{currentTestimonial.name}</b>
                <div className="testimonial-controls">
                  <span>{(testimonialIndex % testimonials.length) + 1}/{testimonials.length}</span>
                  <button type="button" onClick={() => changeTestimonial(-1)} disabled={testimonials.length < 2} aria-label="Testimoni sebelumnya"><ChevronIcon className="inline-action-icon is-prev" /></button>
                  <button type="button" onClick={() => changeTestimonial(1)} disabled={testimonials.length < 2} aria-label="Testimoni berikutnya"><ChevronIcon className="inline-action-icon" /></button>
                </div>
              </div>
            </div>
          ) : (
            <div className="promo-copy testimonial-empty">
              <span className="promo-kicker">CUSTOMER STORIES</span>
              <h2>Testimoni<br />Pelanggan</h2>
              <p>Cerita pelanggan yang ditambahkan admin akan tampil di sini.</p>
            </div>
          )}
          <button type="button" className="promo-arrow" onClick={goTestimonials} aria-label="Buka halaman testimoni"><ChevronIcon /></button>
        </article>
      </section>
      <section className="catalog-section"><div className="catalog-search-row reveal"><label className="search"><SparkleFour className="search-star" color="#ffde86" outline="#f6c25f" /><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search for products..." aria-label="Cari produk" /><SearchIcon className="search-icon" /></label><div className="view-switch"><button className={view==='grid'?'view-btn selected':'view-btn'} onClick={()=>setView('grid')} aria-label="Tampilan kisi"><GridIcon /></button><button className={view==='list'?'view-btn selected':'view-btn'} onClick={()=>setView('list')} aria-label="Tampilan daftar"><ListIcon /></button></div></div><nav className="category-bar reveal" aria-label="Kategori produk">
        <div className="category-track">
          <button type="button" className={selectedCategory==='all'?'category-chip active':'category-chip'} onClick={()=>setSelectedCategory('all')}><CategoryAllIcon />Semua</button>
          {staticCategories.filter(({id})=>categoryVisibility[id]!==false).map(({id,label,Icon})=><button type="button" key={id} className={selectedCategory===id?'category-chip active':'category-chip'} onClick={()=>setSelectedCategory(id)}><Icon />{label}</button>)}
        </div>
      </nav><div className="title-row reveal" id="catalog"><ShopArt className="shop-art" /><h2>Our Products</h2><span className="title-rays"><i/><i/><i/></span></div><section className={`products ${view}`}>{visibleProducts.map(p=><article className="product reveal" key={p.id}><div className="product-media"><span className="product-category" style={{ background: "#fff5fa", border: "1px solid #ffc4e1", color: "#d76da8" }}><span className="product-category-icon">{(staticCategories.find((category)=>category.id===normalizeCategoryId(p.category)) || staticCategories[staticCategories.length - 1]).Icon && (() => { const CategoryIcon = (staticCategories.find((category)=>category.id===normalizeCategoryId(p.category)) || staticCategories[staticCategories.length - 1]).Icon; return <CategoryIcon />; })()}</span><span>{(staticCategories.find((category)=>category.id===normalizeCategoryId(p.category)) || staticCategories[staticCategories.length - 1]).label}</span></span><img src={getImageSrc(p.image)} alt={p.name}/><span className="heart liked" aria-hidden="true"><HeartIcon filled /></span></div><div className="product-info">{view === "list" && <><span className="product-category list-product-category" style={{ background: "#fff5fa", border: "1px solid #ffc4e1", color: "#d76da8" }}>{(() => { const productCategory = staticCategories.find((item) => item.id === normalizeCategoryId(p.category)) || staticCategories[staticCategories.length - 1]; const CategoryIcon = productCategory.Icon; return <><span className="product-category-icon"><CategoryIcon /></span><span>{productCategory.label}</span></>; })()}</span><span className="heart liked list-product-like" aria-hidden="true"><HeartIcon filled /></span></>}<h3>{view === "grid" && p.name.length > 14 ? `${p.name.slice(0, 14)}...` : p.name}</h3><div className="product-price-row"><div className="product-price-copy"><strong className="price">mulai {rupiah(getStartingPrice(p))}</strong><small className="variant-count">Tersedia ({Array.isArray(p.variants) ? p.variants.length : 0} varian)</small></div>{view === "list" ? <div className="product-actions"><span className={`stock-status ${normalizeStockStatus(p.stockStatus).toLowerCase()}`}><span className="stock-label">stok</span><span className="stock-value">{normalizeStockStatus(p.stockStatus)}</span></span><button className="buy" onClick={()=>openProductOptions(p)}><CartIcon className="buy-cart"/>Tambah ke cart</button></div> : <span className={`stock-status ${normalizeStockStatus(p.stockStatus).toLowerCase()}`}><span className="stock-label">stok</span><span className="stock-value">{normalizeStockStatus(p.stockStatus)}</span></span>}</div>{view !== "list" && <button className="buy" onClick={()=>openProductOptions(p)}><CartIcon className="buy-cart"/>Tambah ke cart</button>}</div></article>)}{visibleProducts.length===0&&<p className="empty">Produk tidak ditemukan. Coba kata kunci lain.</p>}</section></section>
      <footer className="site-footer reveal" aria-label="Kontak Locusz">
        <div className="site-footer-contact">
          <div className="footer-contact-copy"><span className="footer-kicker">LET'S CONNECT</span><h2>Ada yang ingin ditanyakan?</h2><p>Hubungi admin untuk info produk, ketersediaan, atau bantuan pesanan.</p></div>
          <div className="footer-contact-row">
            <a className="footer-contact-card is-whatsapp" href={`https://wa.me/${adminWhatsApp}?text=${encodeURIComponent('Halo Admin Locusz! Saya ingin bertanya mengenai produk.')}`} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp admin">
              <span className="footer-contact-icon"><WhatsAppIcon /></span><span className="footer-contact-meta"><b>WhatsApp</b><small>{whatsappHandle}</small></span>
            </a>
            <a className="footer-contact-card is-x" href={xUrl} target="_blank" rel="noopener noreferrer" aria-label="Kunjungi X (Twitter) Locusz">
              <span className="footer-contact-icon"><XIcon /></span><span className="footer-contact-meta"><b>X (Twitter)</b><small>@locusz</small></span>
            </a>
          </div>
        </div>
      </footer>
    </>}

    {page === 'testimonials' && <section className="testimonials-page flow-page">
      <Breadcrumb current="Testimoni pelanggan"/>
      <div className="page-heading testimonials-heading">
        <span className="heading-kicker">REAL STORIES, REAL EXPERIENCES</span>
        <h1>Cerita dari pelanggan <span><HeartIcon className="inline-heart" /></span></h1>
        <p>Pengalaman yang dibagikan pelanggan Locusz. Lihat ulasan pelanggan yang telah dipublikasikan oleh admin Locusz.</p>
      </div>
      <div className="testimonials-layout">
        <section className="testimonial-wall" aria-label="Daftar testimoni pelanggan">
          <div className="testimonial-wall-heading"><div><span className="heading-kicker">CUSTOMER LOVE</span><h2>Ulasan pelanggan</h2></div><span className="testimonial-count">{testimonials.length} ulasan</span></div>
          {testimonialsLoading ? <div className="testimonial-page-empty"><span><SparkleFour color="currentColor" outline="currentColor" className="inline-sparkle-icon" /></span><b>Memuat testimoni...</b><p>Sebentar, kami sedang menyiapkan cerita pelanggan.</p></div> : testimonials.length ? (
            <div className="testimonial-card-grid">
              {testimonials.map((item) => <article className="testimonial-card" key={item.id}>
                {item.photoUrl ? <a className="testimonial-photo" href={item.photoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Lihat foto dari ${item.name}`}><img src={item.photoUrl} alt={`Foto testimoni dari ${item.name}`} loading="lazy"/></a> : <div className="testimonial-photo-placeholder" aria-hidden="true"><span><HeartIcon className="inline-heart" /></span><small>LOCUSZ CUSTOMER STORY</small></div>}
                <div className="testimonial-card-body">
                  <div className="testimonial-card-rating" aria-label={`Rating ${item.rating} dari 5`}>
                    {Array.from({ length: 5 }, (_, index) => {
                      const isFilled = index < (Number(item.rating) || 5);
                      return <StarFive key={index} className="rating-star" color={isFilled ? '#e7a34e' : '#f4eaf2'} outline={isFilled ? '#d28c36' : '#d9c5db'} />;
                    })}
                  </div>
                  <blockquote>“{item.message}”</blockquote>
                  <div className="testimonial-card-meta"><b>{item.name}</b><time>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}) : 'Pelanggan Locusz'}</time></div>
                </div>
              </article>)}
            </div>
          ) : <div className="testimonial-page-empty"><span><HeartIcon className="inline-heart" /></span><b>Belum ada testimoni yang dipublikasikan</b><p>Testimoni yang ditambahkan oleh admin akan ditampilkan di sini.</p></div>}
        </section>

      </div>
      <button type="button" className="continue-shopping testimonials-back" onClick={goHome}><ArrowLeftIcon className="inline-action-icon" /> Kembali ke toko</button>
    </section>}

    {page === 'login' && <section className="admin-login-page flow-page">
      <div className="login-card">
        <div className="binder-rings" aria-hidden="true"><i/><i/><i/><i/></div>
        <span className="bookmark-tab bookmark-tab-login" aria-hidden="true" />
        <button className="login-back" type="button">LOCUSZ CONTROL CENTER</button>
        <p className="login-intro">Masuk menggunakan akun administrator untuk mengelola toko.</p>
        <form className="admin-login-form" onSubmit={handleAdminLogin}>
          <label htmlFor="admin-email">Email administrator</label>
          <input id="admin-email" type="email" autoComplete="username" value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} placeholder="admin@example.com" required />
          <label htmlFor="admin-password">Password</label>
          <div className="login-password-wrap"><input id="admin-password" type={showLoginPassword ? 'text' : 'password'} autoComplete="current-password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} placeholder="Masukkan password" required /><button type="button" onClick={() => setShowLoginPassword((visible) => !visible)} aria-label={showLoginPassword ? 'Sembunyikan password' : 'Tampilkan password'}>{showLoginPassword ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.2-1.3 2.5-2.5 3.6M6.2 6.2C4.1 7.4 2.8 9.3 2.5 12c.5 1.4 2 3.5 4.5 5a10 10 0 005 1.3c1.2 0 2.3-.2 3.3-.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.8"/></svg>}</button></div>
          {loginError && <p className="login-error" role="alert">{loginError}</p>}
          <button className="primary-action login-submit" type="submit" disabled={loginBusy || authPending}>{loginBusy ? 'Memverifikasi...' : 'Masuk sebagai admin'}</button>
        </form>
        <p className="login-footnote">Akses terbatas untuk administrator yang terdaftar.</p>
      </div>
    </section>}
    {page === 'cart' && <section className="flow-page"><Breadcrumb current="Cart"/><div className="page-heading"><span className="heading-kicker">YOUR LITTLE HAUL</span><h1>My Cart <span><HeartIcon className="inline-heart" /></span></h1><p>Barang lucu pilihanmu, siap dibawa pulang.</p></div>{cartItems.length ? <div className="cart-layout"><section className="cart-list"><div className="cart-list-head"><b>Produk</b><span>{totalQty} item di keranjang</span></div>{cartItems.map(p=><article className="cart-item" key={p.id}><div className="cart-thumb"><img src={p.image} alt={p.name}/></div><div className="cart-item-info"><h3>{p.name}</h3><small>{p.variant} · subscription</small><strong>{rupiah(p.price)}</strong><button className="remove-item" onClick={()=>changeQty(p.cartKey,-p.qty)}>Hapus</button></div><div className="qty-control"><button onClick={()=>changeQty(p.cartKey,-1)} aria-label="Kurangi">−</button><b>{p.qty}</b><button onClick={()=>changeQty(p.cartKey,1)} aria-label="Tambah">+</button></div><b className="line-total">{rupiah(p.price*p.qty)}</b></article>)}<button className="continue-shopping" onClick={goHome}><ArrowLeftIcon className="inline-action-icon" /> Lanjut belanja</button></section><div className="cart-side"><Summary/><button className="primary-action" onClick={goCheckout}>Lanjut ke checkout <span><HeartIcon className="inline-heart" /></span></button><p className="secure-note"><SparkleFour color="currentColor" outline="currentColor" className="inline-sparkle-icon" /> Checkout aman & nyaman</p></div></div>:<div className="empty-cart"><div className="empty-basket"><HeartIcon className="inline-heart" /></div><h2>Keranjangmu masih kosong</h2><p>Belum ada little things yang kamu pilih.</p><button className="primary-action" onClick={goHome}>Jelajahi produk <span><ArrowRightIcon className="inline-action-icon" /></span></button></div>}</section>}
    {page === 'checkout' && <section className="flow-page"><Breadcrumb current="Pembayaran QRIS"/><div className="page-heading"><span className="heading-kicker">ALMOST YOURS <HeartIcon className="inline-heart" /></span><h1>Payment <span><HeartIcon className="inline-heart" /></span></h1><p>Scan QRIS, upload bukti pembayaran, lalu kirim pesanan ke WhatsApp.</p></div>
      {checkoutMode === 'choice' ? <div className="checkout-choice-wrap">
        <div className="checkout-choice-intro"><span className="choice-sparkle"><SparkleFour color="currentColor" outline="currentColor" className="inline-sparkle-icon" /></span><h2>Bagaimana kamu ingin melanjutkan?</h2><p>Kamu bisa bertanya dulu kepada admin mengenai ketersediaan produk atau langsung melanjutkan pembayaran.</p></div>
        <div className="checkout-choice-grid">
          <article className="checkout-choice-card ask-choice"><div className="choice-icon"><HeartIcon className="inline-heart" /></div><span className="choice-kicker">BUTUH INFO DULU?</span><h3>Tanyakan ke Admin</h3><p>Konfirmasi ketersediaan, detail paket, atau tanyakan hal lain sebelum memesan.</p><button type="button" className="choice-secondary-action" onClick={askAdminWhatsApp}>Chat Admin via WhatsApp <span><ExternalLinkIcon className="inline-action-icon" /></span></button></article>
          <article className="checkout-choice-card direct-choice"><div className="choice-icon"><SparkleFour color="currentColor" outline="currentColor" className="inline-sparkle-icon" /></div><span className="choice-kicker">SUDAH SIAP MEMESAN?</span><h3>Langsung Checkout</h3><p>Lanjutkan ke pembayaran QRIS, lalu kirim bukti pembayaran melalui WhatsApp.</p><button type="button" className="choice-primary-action" onClick={() => setCheckoutMode('payment')}>Lanjut ke Pembayaran <span><ArrowRightIcon className="inline-action-icon" /></span></button></article>
        </div>
        <div className="checkout-choice-summary"><b>{totalQty} item di keranjang</b><strong>{rupiah(total)}</strong><button type="button" onClick={goCart}><ArrowLeftIcon className="inline-action-icon" /> Kembali ke keranjang</button></div>
      </div> : <form className="payment-page-layout" onSubmit={sendOrderWhatsApp}>
        <section className="payment-main">
          <div className="qris-card"><div className="qris-card-top"><span className="qris-brand"><HeartIcon className="inline-heart" /> locusz.</span><span className="qris-badge">QRIS PAYMENT</span></div><div className="qris-instruction">Scan QR Code<br/>untuk membayar</div><div className="qris-placeholder"><div className="qris-fake-pattern" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><span>QRIS TOKO</span></div><strong className="qris-amount">{rupiah(total)}</strong><p className="qris-caption">Gunakan aplikasi mobile banking atau e-wallet yang mendukung QRIS.</p><div className="qris-decor-heart"><HeartIcon className="inline-heart" /></div></div>
          <div className="form-card proof-card"><div className="form-title"><span>01</span><div><h2>Upload bukti pembayaran</h2><p>Pastikan nominal dan status pembayaran terlihat.</p></div></div><label className="proof-upload" htmlFor="payment-proof">{proofFile ? <><img src={proofPreview} alt="Preview bukti pembayaran"/><span className="proof-ready">Bukti pembayaran dipilih</span><small>{proofFile.name}</small></>:<><span className="upload-symbol"><PlusIcon className="admin-inline-icon" /></span><b>Pilih foto / screenshot bukti bayar</b><small>PNG, JPG, JPEG</small></>}<input id="payment-proof" type="file" accept="image/png,image/jpeg,image/jpg" onChange={handleProofUpload} required={!proofFile} /></label>{proofFile && <button type="button" className="proof-remove" onClick={()=>{setProofFile(null);setProofPreview('')}}>Hapus file dan pilih ulang</button>}</div>
        </section>
        <aside className="payment-side"><div className="form-card checkout-review"><div className="form-title"><span>03</span><div><h2>Daftar pesanan</h2><p>{totalQty} item · {rupiah(total)}</p></div></div>{cartItems.map(p=><div className="review-item" key={p.id}><img src={p.image} alt={p.name}/><div><b>{p.name}</b><small>{p.variant} · Qty {p.qty}</small></div><strong>{rupiah(p.price*p.qty)}</strong></div>)}<Summary compact/><button className="primary-action submit-order" type="submit" disabled={!proofFile}>Kirim pesanan via WhatsApp <span><ExternalLinkIcon className="inline-action-icon" /></span></button><p className="secure-note">{proofFile?'Bukti terlampir secara manual setelah WhatsApp terbuka.':'Upload bukti bayar terlebih dahulu untuk melanjutkan.'}</p></div><button type="button" className="back-cart" onClick={goCart}><ArrowLeftIcon className="inline-action-icon" /> Kembali ke keranjang</button></aside>
      </form>}
      {checkoutMode === 'payment' && <button type="button" className="back-cart checkout-change-choice" onClick={() => setCheckoutMode('choice')}><ArrowLeftIcon className="inline-action-icon" /> Ubah pilihan checkout</button>}
    </section>}
    {page==='admin' && adminAccess && authSession?.user && <section className="admin-page flow-page"><div className="admin-top"><div><span className="heading-kicker">LOCUSZ CONTROL CENTER</span><h1>Admin <span><HeartIcon className="inline-heart" /></span></h1><p>Kelola pricelist, kategori, testimoni, dan banner toko.</p></div><div className="admin-top-actions"><button className="admin-exit" onClick={goHome}><ArrowLeftIcon className="inline-action-icon" /> Kembali ke toko</button><button className="admin-logout" onClick={handleAdminLogout}>Keluar akun</button></div></div><div className="admin-stats"><article className="admin-stat-card"><span>Produk</span><strong>{products.length}</strong></article><article className="admin-stat-card"><span>Kategori aktif</span><strong>{Object.values(categoryVisibility||{}).filter((value)=>value!==false).length}</strong></article><article className="admin-stat-card"><span>Banner</span><strong>{slides.length}</strong></article><article className="admin-stat-card"><span>Testimoni</span><strong>{adminTestimonials.length}</strong></article></div><div className="admin-tabs"><button className={adminTab==='products'?'active':''} onClick={()=>setAdminTab('products')}>Katalog pricelist ({products.length})</button><button className={adminTab==='categories'?'active':''} onClick={()=>setAdminTab('categories')}>Kelola kategori</button><button className={adminTab==='slides'?'active':''} onClick={()=>setAdminTab('slides')}>Carousel ({slides.length})</button><button className={adminTab==='testimonials'?'active':''} onClick={()=>setAdminTab('testimonials')}>Testimoni ({adminTestimonials.length})</button><button className={adminTab==='contacts'?'active':''} onClick={()=>setAdminTab('contacts')}>Kontak & WhatsApp</button><button className={adminTab==='account'?'active':''} onClick={()=>{setAdminTab('account');fetch('/api/admin/account',{credentials:'include'}).then(r=>r.json()).then(d=>{if(d.user){setAccountName(d.user.name||'');setAccountEmail(d.user.email||'');}}).catch(()=>{});}}>Akun Admin</button></div>
{adminTab==='products' && <div className="admin-content"><div className="admin-list"><div className="admin-list-head"><h2>Produk subscription</h2><button className="admin-add" onClick={()=>setEditingProduct({id:Date.now(),name:'Produk baru',price:0,image:'',category:'lainnya',soldCount:0,stockStatus:'Tersedia',variants:[{label:'1 bulan',price:0}]})}><PlusIcon className="admin-inline-icon" /> Tambah produk</button></div>{products.map(p=><article className="admin-product-row" key={p.id}><img src={p.image} alt=""/><div><b>{p.name}</b><small>{p.variants?.length||1} paket · mulai {rupiah(p.variants?.[0]?.price||p.price)}</small></div><button onClick={()=>setEditingProduct({...p,variants:[...(p.variants||[{label:'1 bulan',price:p.price}])]})}>Edit</button><button className="admin-delete" onClick={()=>deleteProduct(p.id)}>Hapus</button></article>)}</div>{editingProduct && <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setEditingProduct(null)}}><section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-product-title"><button className="modal-close" onClick={()=>setEditingProduct(null)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon"/></button><div className="admin-editor"><div className="admin-list-head"><h2>Edit pricelist</h2><button onClick={()=>setEditingProduct(null)}><CloseIcon className="admin-inline-icon" /></button></div><label>Nama produk<input value={editingProduct.name} onChange={e=>setEditingProduct({...editingProduct,name:e.target.value})}/></label><div className="product-admin-fields"><label>Kategori produk<select value={normalizeCategoryId(editingProduct.category)} onChange={e=>setEditingProduct({...editingProduct,category:e.target.value})}>{staticCategories.map(({id,label})=><option key={id} value={id}>{label}</option>)}</select></label><label>Jumlah terjual<input type="number" min="0" value={editingProduct.soldCount??0} onChange={e=>setEditingProduct({...editingProduct,soldCount:Math.max(0,Number(e.target.value)||0)})}/></label><label>Status stok<select value={normalizeStockStatus(editingProduct.stockStatus)} onChange={e=>setEditingProduct({...editingProduct,stockStatus:e.target.value})}><option>Tersedia</option><option>Terbatas</option><option>Habis</option></select></label></div><label>Google Drive / Image URL<input value={editingProduct.image||''} onChange={e=>setEditingProduct({...editingProduct,image:e.target.value})} placeholder="Paste link Google Drive di sini"/></label><p className="image-url-help">Upload gambar ke Google Drive, ubah akses menjadi <b>Anyone with the link</b>, lalu tempel link-nya di sini.</p>{editingProduct.image&&<div className="admin-image-preview"><span>Preview foto produk</span><img src={getImageSrc(editingProduct.image)} alt="Preview produk" onError={e=>{e.currentTarget.style.display='none'}}/></div>}<b>Paket / durasi</b><button className="admin-add" onClick={()=>setEditingProduct({...editingProduct,variants:[...editingProduct.variants,{label:'Paket baru',price:0}]})}><PlusIcon className="admin-inline-icon" /> Paket</button>{editingProduct.variants.map((v,i)=><div className="variant-edit-row" key={i}><input value={v.label} onChange={e=>setEditingProduct({...editingProduct,variants:editingProduct.variants.map((x,j)=>j===i?{...x,label:e.target.value}:x)})}/><input type="number" value={v.price} onChange={e=>setEditingProduct({...editingProduct,variants:editingProduct.variants.map((x,j)=>j===i?{...x,price:Number(e.target.value)}:x)})}/><button onClick={()=>setEditingProduct({...editingProduct,variants:editingProduct.variants.filter((_,j)=>j!==i)})}><CloseIcon className="admin-inline-icon" /></button></div>)}<button className="primary-action" onClick={saveProduct} disabled={productSaving}>{productSaving ? 'Menyimpan...' : 'Simpan produk'}</button></div></section></div>}</div>}
{adminTab==='categories' && <div className="admin-category-panel">
  <div className="admin-category-intro"><h2>Kategori katalog</h2><p>Aktifkan kategori yang ingin ditampilkan pada katalog. Kategori bawaan tidak dapat ditambah, dihapus, atau diganti namanya.</p></div>
  <div className="admin-category-list">
    {staticCategories.map(({id,label,Icon})=><article className="admin-category-row" key={id}>
      <span className="admin-category-icon"><Icon /></span>
      <span className="admin-category-copy"><b>{label}</b><small>{categoryVisibility[id]!==false?'Ditampilkan di katalog':'Disembunyikan dari katalog'}</small></span>
      <button type="button" role="switch" aria-checked={categoryVisibility[id]!==false} aria-label={(categoryVisibility[id]!==false?'Nonaktifkan':'Aktifkan')+' kategori '+label} className={categoryVisibility[id]!==false?'category-toggle is-on':'category-toggle'} onClick={()=>{const nextEnabled=categoryVisibility[id]===false;setCategoryVisibility(old=>({...old,[id]:nextEnabled}));if(!nextEnabled&&selectedCategory===id)setSelectedCategory('all');setToast('Kategori '+label+' '+(nextEnabled?'diaktifkan':'dinonaktifkan'));}}><span /></button>
    </article>)}
  </div>
  <p className="admin-category-note">Perubahan tersimpan otomatis pada browser ini dan langsung diterapkan ke katalog.</p>
</div>}

{adminTab==='testimonials' && <div className="testimonial-admin-panel">
  <div className="testimonial-admin-intro"><div><span className="heading-kicker">CUSTOMER STORIES</span><h2>Kelola testimoni</h2><p>Tambahkan testimoni melalui formulir admin, lalu edit, publikasikan, sembunyikan, atau hapus dari panel ini.</p></div><button type="button" className="admin-add" onClick={()=>setEditingTestimonial({id:null,name:'',message:'',rating:5,status:'approved',photoData:'',photoPreview:'',photoChanged:false})}><PlusIcon className="admin-inline-icon" /> Tambah testimoni</button></div>
  {testimonialAdminLoading ? <p className="admin-testimonial-empty">Memuat daftar testimoni...</p> : adminTestimonials.length ? <div className="testimonial-admin-list">
    {adminTestimonials.map(item=><article className="testimonial-admin-card" key={item.id}>
      {item.photoUrl ? <img className="testimonial-admin-thumb" src={item.photoUrl} alt="" loading="lazy"/> : <div className="testimonial-admin-thumb testimonial-admin-thumb-empty"><HeartIcon className="inline-heart" /></div>}
      <div className="testimonial-admin-card-copy"><div className="testimonial-admin-name-row"><b>{item.name}</b><span className={`testimonial-status status-${item.status}`}>{item.status==='approved'?'Dipublikasikan':item.status==='rejected'?'Ditolak':'Menunggu'}</span></div><div className="admin-testimonial-stars" aria-label={`Rating ${item.rating} dari 5`}>
         {Array.from({ length: 5 }, (_, index) => {
           const isFilled = index < (Number(item.rating) || 5);
           return <StarFive key={index} color={isFilled ? '#e5a04d' : '#f0e6ee'} outline={isFilled ? '#d28c36' : '#d8c8d5'} />;
         })}
       </div><p>{item.message}</p></div>
      <div className="testimonial-admin-actions">
        {item.status!=='approved' && <button type="button" className="testimonial-approve" onClick={()=>changeTestimonialStatus(item,'approved')}>Setujui</button>}
        {item.status==='approved' && <button type="button" className="testimonial-hide" onClick={()=>changeTestimonialStatus(item,'pending')}>Sembunyikan</button>}
        <button type="button" onClick={()=>setEditingTestimonial({...item,photoData:'',photoPreview:item.photoUrl||'',photoChanged:false})}>Edit</button>
        <button type="button" className="admin-delete" onClick={()=>deleteTestimonial(item.id)}>Hapus</button>
      </div>
    </article>)}
  </div> : <p className="admin-testimonial-empty">Belum ada testimoni. Gunakan tombol Tambah testimoni untuk membuat testimoni yang akan ditampilkan di toko.</p>}
  {editingTestimonial && <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setEditingTestimonial(null)}}><section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-testimonial-title"><button className="modal-close" onClick={()=>setEditingTestimonial(null)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon"/></button><div className="admin-editor testimonial-admin-editor">
    <div className="admin-list-head"><h2>{editingTestimonial.id != null ? 'Edit testimoni' : 'Tambah testimoni'}</h2><button type="button" onClick={()=>setEditingTestimonial(null)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button></div>
    <label>Nama tampilan pelanggan<input maxLength={80} value={editingTestimonial.name} onChange={event=>setEditingTestimonial({...editingTestimonial,name:event.target.value})} placeholder="Contoh: N***a"/></label>
    <label>Rating<select value={editingTestimonial.rating} onChange={event=>setEditingTestimonial({...editingTestimonial,rating:Number(event.target.value)})}>{[5,4,3,2,1].map(value=><option key={value} value={value}>{value} dari 5 bintang</option>)}</select></label>
    <label>Isi testimoni<textarea rows={4} maxLength={300} value={editingTestimonial.message} onChange={event=>setEditingTestimonial({...editingTestimonial,message:event.target.value})} placeholder="Tulis ulasan pelanggan..."/></label>
    <small className="admin-help">{String(editingTestimonial.message || '').length}/300 karakter</small>
    <label>Status publikasi<select value={editingTestimonial.status||'approved'} onChange={event=>setEditingTestimonial({...editingTestimonial,status:event.target.value})}><option value="pending">Menunggu</option><option value="approved">Dipublikasikan</option><option value="rejected">Ditolak</option></select></label>
    <div className="testimonial-upload">
      <span className="testimonial-upload-label">Foto testimoni <small>Opsional</small></span>
      {editingTestimonial.photoPreview && <img className="testimonial-admin-preview" src={editingTestimonial.photoPreview} alt="Preview foto testimoni"/>}
      <label className="testimonial-upload-control" htmlFor="admin-testimonial-photo"><span className="testimonial-upload-plus"><PlusIcon className="admin-inline-icon" /></span><span><b>{editingTestimonial.photoPreview?'Ganti foto':'Tambahkan foto'}</b><small>JPG, PNG, WEBP · Maks. 5 MB</small></span><input id="admin-testimonial-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAdminTestimonialPhoto}/></label>
      {editingTestimonial.photoPreview && <button className="testimonial-photo-remove" type="button" onClick={()=>setEditingTestimonial({...editingTestimonial,photoData:'',photoPreview:'',photoChanged:true})}>Hapus foto</button>}
    </div>
    <button type="button" className="primary-action" onClick={saveTestimonial} disabled={testimonialSaving}>{testimonialSaving ? 'Menyimpan...' : 'Simpan testimoni'}</button>
    <button type="button" className="admin-cancel" onClick={()=>setEditingTestimonial(null)}>Batal</button>
  </div></section></div>}
</div>}

{adminTab==='slides' && <div className="admin-content"><div className="admin-list"><h2>Banner carousel</h2><button className="admin-add" onClick={addSlide}><PlusIcon className="admin-inline-icon" /> Tambah banner</button>{slides.map((sl,i)=><article className="admin-slide-row" key={i}><img src={sl.image} alt=""/><div><b>Slide {i+1}</b><small>{sl.caption}</small></div><button onClick={()=>setEditingSlide(i)}>Edit</button><button className="admin-delete" onClick={()=>deleteSlide(i)}>Hapus</button></article>)}</div><div className="admin-editor"><h2>Edit banner</h2><label>Slide<select value={editingSlide} onChange={e=>setEditingSlide(Number(e.target.value))}>{slides.map((_,i)=><option value={i}>Slide {i+1}</option>)}</select></label><label>Caption<input value={slides[editingSlide]?.caption||''} onChange={e=>setSlides(old=>old.map((x,i)=>i===editingSlide?{...x,caption:e.target.value}:x))}/></label><label>Judul banner<input value={slides[editingSlide]?.adminTitle||''} onChange={e=>setSlides(old=>old.map((x,i)=>i===editingSlide?{...x,adminTitle:e.target.value}:x))} placeholder="Discover | the Best Deals!"/></label><label>Google Drive / Image URL<input value={slides[editingSlide]?.image||''} onChange={e=>setSlides(old=>old.map((x,i)=>i===editingSlide?{...x,image:e.target.value}:x))} placeholder="Paste link Google Drive di sini"/></label><p className="image-url-help">Upload banner ke Google Drive, aktifkan <b>Anyone with the link</b>, lalu paste link di sini.</p>{slides[editingSlide]?.image&&<div className="admin-image-preview banner-preview"><span>Preview banner</span><img src={getImageSrc(slides[editingSlide].image)} alt="Preview banner" onError={e=>{e.currentTarget.style.display='none'}}/></div>}<button className="primary-action" onClick={saveSlide} disabled={slideSaving}>{slideSaving ? 'Menyimpan...' : 'Simpan carousel'}</button></div></div>}</section>}
    {adminTab==='contacts' && <div className="admin-content"><div className="admin-list"><h2>Kontak & WhatsApp</h2><p className="admin-category-note">Nomor WhatsApp digunakan untuk redirect pesanan dan kontak footer. Link X (Twitter) ditampilkan di footer.</p></div><div className="admin-editor"><label>Nomor WhatsApp admin (tanpa +, contoh 628xxx)<input value={adminWhatsApp} onChange={e=>setAdminWhatsApp(e.target.value)} placeholder="6281234567890"/></label><label>Tampilan nomor WhatsApp di footer<input value={whatsappHandle} onChange={e=>setWhatsappHandle(e.target.value)} placeholder="+62 812-3456-7890"/></label><label>Link X (Twitter)<input value={xUrl} onChange={e=>setXUrl(e.target.value)} placeholder="https://x.com/locusz"/></label><button className="primary-action" onClick={saveSettings} disabled={settingsSaving}>{settingsSaving ? 'Menyimpan...' : 'Simpan kontak'}</button></div></div>}{adminTab==='account' && <div className="admin-content"><div className="admin-editor"><h2>Akun Admin</h2><label>Nama<input value={accountName} onChange={e=>setAccountName(e.target.value)} /></label><label>Email<input value={accountEmail} onChange={e=>setAccountEmail(e.target.value)} /></label><label>Password saat ini<input type="password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} /></label><label>Password baru<input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="Minimal 8 karakter" /></label><button className="primary-action" disabled={accountSaving} onClick={async()=>{setAccountSaving(true);try{const r=await fetch('/api/admin/account',{method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:accountName,email:accountEmail,currentPassword,newPassword:newPassword||undefined})});const d=await r.json();if(!r.ok) throw new Error(d.message||'Gagal');setToast('Akun diperbarui');setCurrentPassword('');setNewPassword('');}catch(e){setToast(e.message);}finally{setAccountSaving(false);}}}>{accountSaving?'Menyimpan...':'Simpan akun'}</button></div></div>}
{showGuideModal && <div className="modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setShowGuideModal(false);}}><section className="option-modal guide-modal" role="dialog" aria-modal="true" aria-labelledby="guide-modal-title"><button className="modal-close" onClick={()=>setShowGuideModal(false)} aria-label="Tutup panduan"><CloseIcon className="admin-inline-icon" /></button><div className="guide-modal-heading"><span className="heading-kicker">SHOPPING GUIDE</span><h2 id="guide-modal-title">Panduan Pembelian</h2><p>Ikuti langkah berikut untuk menyelesaikan pesanan di Locusz.</p></div><ol className="guide-steps"><li><span>01</span><div><b>Pilih produk</b><p>Temukan produk yang kamu inginkan, lalu buka pilihan paket atau variannya.</p></div></li><li><span>02</span><div><b>Tentukan varian dan jumlah</b><p>Pilih durasi atau varian yang sesuai, kemudian tambahkan produk ke keranjang.</p></div></li><li><span>03</span><div><b>Periksa keranjang</b><p>Pastikan produk, varian, jumlah, dan total pesanan sudah benar sebelum checkout.</p></div></li><li><span>04</span><div><b>Lakukan pembayaran</b><p>Ikuti instruksi checkout dan selesaikan pembayaran melalui QRIS sesuai nominal pesanan.</p></div></li><li><span>05</span><div><b>Konfirmasi ke admin</b><p>Kirim bukti pembayaran melalui WhatsApp admin dan sertakan informasi pesanan agar dapat diproses.</p></div></li></ol><button className="primary-action guide-modal-action" onClick={()=>setShowGuideModal(false)}>Mengerti, mulai belanja <span><HeartIcon className="inline-heart" /></span></button></section></div>}{optionProduct && <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOptionProduct(null)}}><section className="option-modal" role="dialog" aria-modal="true" aria-labelledby="option-title"><button className="modal-close" onClick={()=>setOptionProduct(null)} aria-label="Tutup"><CloseIcon className="admin-inline-icon" /></button><div className="option-product-head"><img src={getImageSrc(optionProduct.image)} alt={optionProduct.name}/><div><span className="heading-kicker">PILIH PAKET</span><h2 id="option-title">{optionProduct.name}</h2><p>Pilih durasi subscription yang kamu inginkan.</p></div></div><div className="variant-list">{(optionProduct.variants||[{label:'1 bulan',price:optionProduct.price}]).map(v=><button type="button" className={selectedVariant===v.label?'variant-option selected':'variant-option'} key={v.label} onClick={()=>setSelectedVariant(v.label)}><span className="variant-radio"/><span className="variant-label"><b>{v.label}</b><small>{v.description||'Akses premium'}</small></span><strong>{rupiah(v.price)}</strong></button>)}</div><div className="modal-bottom"><div><small>Total per item</small><b>{rupiah(optionProduct.variants?.find(v=>v.label===selectedVariant)?.price||optionProduct.price)}</b></div><button className="primary-action" onClick={addSelectedToCart}>Tambah ke cart <span><HeartIcon className="inline-heart" /></span></button></div></section></div>}
      <img className="cloud cloud-bottom-left reveal" src={cloudBottomLeftImg} alt="" aria-hidden="true" />
      <img className="cloud cloud-bottom-right reveal" src={cloudBottomRightImg} alt="" aria-hidden="true" /><div className={toast?'toast show':'toast'} role="status" aria-live="polite">{toast}</div>
    </main>
    {showInitialLoader && <LoadingScreen assets={loadingAssets} ready={!dataLoading} onComplete={() => setShowInitialLoader(false)} />}
  </>;
}
