import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { authClient } from './lib/auth-client.js';
import './styles.css';
import cloudTopImg from './assets/cloud-top-left.webp';
import cloudMainImg from './assets/cloud-main.webp';
import cloudBottomLeftImg from './assets/cloud-bottom-left.webp';
import cloudBottomRightImg from './assets/cloud-bottom-right.webp';
import { ShopArt } from './illustrations';
import TestimonialReviewPage from './TestimonialReviewPage.jsx';
import { prepareTestimonialPhoto } from './lib/photo.js';
import { CartIcon, ChevronIcon, GreetingMoon, GreetingSun, SunIcon, GridIcon, HeartIcon, ListIcon, MoonIcon, SearchIcon, SparkleFour, StarFive, BrandStar, CategoryAllIcon, GamepadIcon, PhoneCreditIcon, StreamingIcon, EducationIcon, EditingIcon, DesignIcon, MusicIcon, WalletIcon, MoreCategoryIcon, GearIcon, ArrowRightIcon, ExternalLinkIcon, WhatsAppIcon, XIcon, PlusIcon, MinusIcon, CloseIcon, SidebarIcon, ColumnsIcon, DownloadIcon, GoogleIcon, AlertIcon } from './icons';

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
const formatAdminDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

function AdminDropdown({ value, options, onChange, placeholder = 'Pilih opsi', searchable = false, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = options.find((option) => String(option.value) === String(value));
  const filtered = options.filter((option) => !searchable || option.label.toLowerCase().includes(query.trim().toLowerCase()));
  const close = () => { setOpen(false); setQuery(''); };
  return (
    <div style={{ position: 'relative' }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
      <button type="button" disabled={disabled} aria-haspopup="listbox" aria-expanded={open} onClick={() => { if (open) close(); else setOpen(true); }} style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 11, background: 'var(--surface-solid)', color: 'var(--text)', fontSize: 12, fontWeight: 600, textAlign: 'left', cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, opacity: disabled ? 0.6 : 1 }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selected?.label || placeholder}</span>
        <span style={{ fontSize: 10, color: 'var(--muted)', flex: 'none' }}>{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div role="listbox" style={{ position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 4, zIndex: 30, border: '1px solid var(--border)', borderRadius: 11, background: 'var(--surface-solid)', padding: 8, boxShadow: '0 8px 24px rgba(0,0,0,.15)', display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflow: 'auto' }}>
          {searchable && <input type="search" placeholder="Cari..." value={query} onChange={(event) => setQuery(event.target.value)} style={{ padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface)', color: 'var(--text)', fontSize: 12 }} />}
          {filtered.map((option) => {
            const active = String(option.value) === String(value);
            return <button type="button" role="option" aria-selected={active} key={option.value} onClick={() => { onChange(option.value); close(); }} style={{ textAlign: 'left', padding: '8px 10px', border: 0, borderRadius: 8, background: active ? 'var(--accent)' : 'transparent', color: active ? '#fff' : 'var(--text)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>{option.label}</button>;
          })}
          {!filtered.length && <span style={{ fontSize: 11, color: 'var(--muted)', padding: '4px 2px' }}>Tidak ditemukan.</span>}
        </div>
      )}
    </div>
  );
}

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
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; document.documentElement.style.overflow = previousHtmlOverflow; };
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



export default function App() {
  const [query, setQuery] = useState('');
  const { data: authSession, isPending: authPending } = authClient.useSession();
  const [adminAccess, setAdminAccess] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState(() => (new URLSearchParams(window.location.search).has('googleError') ? 'Login Google gagal. Akun Google ini belum terdaftar sebagai administrator.' : ''));
  const [products, setProducts] = useState([]);
  const [slides, setSlides] = useState([]);
  const [adminWhatsApp, setAdminWhatsApp] = useState('6281234567890');
  const [whatsappHandle, setWhatsappHandle] = useState('+62 812-3456-7890');
  const [xUrl, setXUrl] = useState('https://x.com/locuzs');
  const [orderWhatsApp, setOrderWhatsApp] = useState('6281234567890');
  const [qrisImage, setQrisImage] = useState('');
  const [orderGreeting, setOrderGreeting] = useState('Halo Locuzs! Saya ingin konfirmasi pesanan:');
  const [homeGreeting, setHomeGreeting] = useState('Selamat datang di Locuzs 👋');
  const [homeGreetingMode, setHomeGreetingMode] = useState('auto');
  const [homeGreetingDescription, setHomeGreetingDescription] = useState('Akun premium & produk digital, dari game sampai pulsa. Bayar lewat QRIS, langsung diproses admin.');
  const [personalizationEditing, setPersonalizationEditing] = useState(false);
  const [greetingModeDropdownOpen, setGreetingModeDropdownOpen] = useState(false);
  const [expandedPersonalizationSection, setExpandedPersonalizationSection] = useState('');
  const [personalizationDraft, setPersonalizationDraft] = useState({ homeGreetingMode: 'auto', homeGreeting: 'Selamat datang di Locuzs 👋', homeGreetingDescription: 'Akun premium & produk digital, dari game sampai pulsa. Bayar lewat QRIS, langsung diproses admin.' });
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
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [rekapOrders, setRekapOrders] = useState([]);
  const [paymentProofs, setPaymentProofs] = useState([]);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [viewingSupplier, setViewingSupplier] = useState(null);
  const [supplierDraft, setSupplierDraft] = useState({ name: '', productIds: [], description: '' });
  const [supplierProductQuery, setSupplierProductQuery] = useState('');
  const [supplierProductDropdownOpen, setSupplierProductDropdownOpen] = useState(false);
  const [editingRekap, setEditingRekap] = useState(null);
  const [rekapDraft, setRekapDraft] = useState({ productId: '', supplierId: '', qty: 1 });
  const [viewingRekap, setViewingRekap] = useState(null);
  const [viewingPaymentProof, setViewingPaymentProof] = useState(null);
  const [rekapProductQuery, setRekapProductQuery] = useState('');
  const [rekapProductDropdownOpen, setRekapProductDropdownOpen] = useState(false);
  const [rekapSupplierQuery, setRekapSupplierQuery] = useState('');
  const [rekapSupplierDropdownOpen, setRekapSupplierDropdownOpen] = useState(false);
  const [accountEditing, setAccountEditing] = useState(false);
  const [contactsEditing, setContactsEditing] = useState(false);
  const [contactDraft, setContactDraft] = useState({ adminWhatsApp: '', whatsappHandle: '', xUrl: '' });
  const [paymentEditing, setPaymentEditing] = useState(false);
  const [paymentDraft, setPaymentDraft] = useState({ orderWhatsApp: '', qrisImage: '', orderGreeting: '' });
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [invites, setInvites] = useState([]);
  const [invitesLoading, setInvitesLoading] = useState(false);
  const [inviteModal, setInviteModal] = useState(null);
  const [inviteSaving, setInviteSaving] = useState(false);
  const [copiedToken, setCopiedToken] = useState('');
  const [testimonials, setTestimonials] = useState([]);
  const [adminTestimonials, setAdminTestimonials] = useState([]);
  const [testimonialsLoading, setTestimonialsLoading] = useState(true);
  const [testimonialAdminLoading, setTestimonialAdminLoading] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [testimonialSaving, setTestimonialSaving] = useState(false);
  const [selectedCategory,setSelectedCategory]=useState('all');
  const [showSidebar,setShowSidebar]=useState(false);
  const [categoryVisibility,setCategoryVisibility]=useState(()=>{
    try {
      const saved=JSON.parse(localStorage.getItem('locusz-category-visibility')||'null');
      return Object.fromEntries(staticCategories.map(({id})=>[id,saved?.[id]!==false]));
    } catch {
      return Object.fromEntries(staticCategories.map(({id})=>[id,true]));
    }
  });
  const [editingProduct,setEditingProduct]=useState(null);
  const [editingSlide,setEditingSlide]=useState(null);
  const [bannerToneDropdownOpen,setBannerToneDropdownOpen]=useState(false);
  const [view, setView] = useState('grid');
  const [theme, setTheme] = useState(() => localStorage.getItem('pim-locusz-theme') || 'light');
  const [slide, setSlide] = useState(0);
  const [cart, setCart] = useState({});
  const [toast, setToast] = useState('');
  const [page, setPage] = useState(() => {
    if (/^ulasan\//i.test(window.location.hash.replace(/^#/, ''))) return 'review';
    if (new URLSearchParams(window.location.search).has('googleError')) return 'login';
    const initialHash = window.location.hash.replace(/^#/, '').toLowerCase();
    if (initialHash === 'cara-order') return 'cara-order';
    if (initialHash === 'syarat') return 'syarat';
    return 'home';
  });
  const [reviewToken, setReviewToken] = useState(() => {
    const hash = window.location.hash.replace(/^#/, '');
    return /^ulasan\//i.test(hash) ? hash.slice('ulasan/'.length) : '';
  });
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [pendingWhatsappOrder, setPendingWhatsappOrder] = useState(null);
  const [checkoutMode, setCheckoutMode] = useState('choice');
  const [optionProduct, setOptionProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState('1 bulan');
  const [showInitialLoader, setShowInitialLoader] = useState(() => !/^ulasan\//i.test(window.location.hash.replace(/^#/, '')));
  useEffect(() => {
    const syncFromHash = () => {
      const rawHash = window.location.hash.replace('#', '');
      const hash = rawHash.toLowerCase();
      if (hash.startsWith('ulasan/')) {
        setReviewToken(rawHash.slice('ulasan/'.length));
        setPage('review');
        window.scrollTo({ top: 0 });
        return;
      }
      if (!hash) return;
      if (hash === 'login') setPage('login');
      else if (hash === 'admin') setPage(adminAccess && authSession?.user ? 'admin' : 'login');
      else if (hash === 'cara-order') setPage('cara-order');
      else if (hash === 'syarat') setPage('syarat');
    };
    window.addEventListener('hashchange', syncFromHash);
    syncFromHash();
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [adminAccess, authSession?.user?.id]);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('googleError')) return;
    url.searchParams.delete('googleError');
    window.history.replaceState(window.history.state, '', url);
  }, []);
  useEffect(() => {
    if (!window.history.state) window.history.replaceState({ page, checkoutMode }, '');
    const onPopState = (event) => {
      const state = event.state;
      if (!state || !state.page) return;
      setPage(state.page);
      setCheckoutMode(state.checkoutMode || 'choice');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!showAdminMenu) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setShowAdminMenu(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showAdminMenu]);
  useEffect(() => {
    if (!showSidebar) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setShowSidebar(false); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [showSidebar]);
  useEffect(() => {
    if (page !== 'admin' || !adminAccess) return undefined;
    let active = true;
    Promise.all([
      fetch('/api/suppliers', { credentials: 'include', cache: 'no-store' }),
      fetch('/api/rekap', { credentials: 'include', cache: 'no-store' }),
      fetch('/api/paymentProofs', { credentials: 'include', cache: 'no-store' }),
    ]).then(async ([suppliersResponse, rekapResponse, paymentProofsResponse]) => {
      const suppliersResult = await suppliersResponse.json().catch(() => ({}));
      const rekapResult = await rekapResponse.json().catch(() => ({}));
      const paymentProofsResult = await paymentProofsResponse.json().catch(() => ({}));
      if (!active) return;
      if (Array.isArray(suppliersResult?.suppliers)) setSuppliers(suppliersResult.suppliers);
      if (Array.isArray(rekapResult?.orders)) setRekapOrders(rekapResult.orders);
      if (Array.isArray(paymentProofsResult?.proofs)) setPaymentProofs(paymentProofsResult.proofs);
      if (!suppliersResponse.ok || !rekapResponse.ok || !paymentProofsResponse.ok) {
        throw new Error(suppliersResult.message || rekapResult.message || paymentProofsResult.message || 'Data supplier, rekap, dan bukti gagal dimuat.');
      }
    }).catch((error) => {
      if (active) setToast(error.message || 'Data supplier, rekap, dan bukti gagal dimuat.');
    });
    return () => { active = false; };
  }, [page, adminAccess]);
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
        setXUrl(settingsResult.settings.xUrl || 'https://x.com/locuzs');
        setOrderWhatsApp(settingsResult.settings.orderWhatsApp || '6281234567890');
        setQrisImage(settingsResult.settings.qrisImage || '');
        setOrderGreeting(settingsResult.settings.orderGreeting || 'Halo Locuzs! Saya ingin konfirmasi pesanan:');
        setHomeGreeting(settingsResult.settings.homeGreeting || 'Selamat datang di Locuzs 👋');
        setHomeGreetingMode(settingsResult.settings.homeGreetingMode || 'auto');
        setHomeGreetingDescription(settingsResult.settings.homeGreetingDescription || 'Akun premium & produk digital, dari game sampai pulsa. Bayar lewat QRIS, langsung diproses admin.');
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
    }, { threshold: 0, rootMargin: '0px 0px 0px 0px' });
    pending.forEach((element) => observer.observe(element));
    const revealVisible = () => {
      showInOrder(elements.filter((element) => element.getBoundingClientRect().top < window.innerHeight * 1.05));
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
    if (page !== 'admin' || adminTab !== 'testimonials' || !adminAccess) return undefined;
    let active = true;
    const loadingTimer = window.setTimeout(() => {
      if (active) setInvitesLoading(true);
    }, 0);
    fetch('/api/testimonial-invites', { credentials: 'include', cache: 'no-store' })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Link testimoni gagal dimuat.');
        return result;
      })
      .then((result) => {
        if (active) setInvites(Array.isArray(result?.invites) ? result.invites : []);
      })
      .catch((error) => {
        if (active) setToast(error.message || 'Link testimoni gagal dimuat.');
      })
      .finally(() => {
        window.clearTimeout(loadingTimer);
        if (active) setInvitesLoading(false);
      });
    return () => {
      active = false;
      window.clearTimeout(loadingTimer);
    };
  }, [page, adminTab, adminAccess]);
  useEffect(() => {
    if (page !== 'admin' || adminTab !== 'account' || !adminAccess) return undefined;
    let active = true;
    fetch('/api/admin/account', { credentials: 'include' })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Data akun gagal dimuat.');
        return result;
      })
      .then((result) => {
        if (active && result?.user) {
          setAccountName(result.user.name || '');
          setAccountEmail(result.user.email || '');
        }
      })
      .catch((error) => {
        if (active) setToast(error.message || 'Data akun gagal dimuat.');
      });
    return () => { active = false; };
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
    if (!confirmDialog) return undefined;
    const handleKeyDown = (event) => { if (event.key === 'Escape') setConfirmDialog(null); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmDialog]);
  useEffect(() => {
    if (page !== 'home') return;
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [page, slides.length]);

  const cartItems = useMemo(() => Object.entries(cart).filter(([,qty])=>qty>0).map(([key,qty])=>{ const [productId,variant]=key.split('|'); const p=products.find(x=>x.id===Number(productId)); const price=p?.variants?.find(v=>v.label===variant)?.price ?? p?.price ?? 0; return {...p,cartKey:key,variant,price,qty}; }).filter(p=>p.id), [cart, products]);
  const totalQty = cartItems.reduce((sum, p) => sum + p.qty, 0);
  const subtotal = cartItems.reduce((sum, p) => sum + p.price * p.qty, 0);
  const total = subtotal;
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
  const openNewSlide = () => { setBannerToneDropdownOpen(false); setEditingSlide({ id: null, image: '', tone: 'lavender' }); };
  const openSlideEditor = (slide) => { setBannerToneDropdownOpen(false); setEditingSlide({ ...slide }); };
  const deleteSlide = async (slide) => {
    if (!slide) return;
    try {
      const response = await fetch('/api/slides', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: slide.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Banner gagal dihapus.');
      setSlides((old) => old.filter((item) => String(item.id) !== String(slide.id)));
      setToast('Banner berhasil dihapus');
    } catch (error) {
      setToast(error.message || 'Banner gagal dihapus.');
    }
  };
  const saveSlide = async () => {
    const draft = editingSlide;
    if (!draft) return;
    const isNew = draft.id == null;
    setSlideSaving(true);
    try {
      const payload = {
        image: draft.image || '',
        tone: draft.tone || 'lavender',
      };
      const response = await fetch('/api/slides', {
        method: isNew ? 'POST' : 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isNew ? payload : { id: draft.id, ...payload }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Banner gagal disimpan.');
      const saved = result.slide;
      setSlides((old) => (isNew ? [...old, saved] : old.map((item) => (String(item.id) === String(saved.id) ? saved : item))));
      setEditingSlide(null);
      setToast(isNew ? 'Banner ditambahkan' : 'Banner tersimpan');
    } catch (error) {
      setToast(error.message || 'Banner gagal disimpan.');
    } finally {
      setSlideSaving(false);
    }
  };
  const saveSettings = async (draft = { adminWhatsApp, whatsappHandle, xUrl }) => {
    setSettingsSaving(true);
    try {
      const response = await fetch('/api/settings', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Pengaturan gagal disimpan.');
      if (result.settings) {
        setAdminWhatsApp(result.settings.adminWhatsApp);
        setWhatsappHandle(result.settings.whatsappHandle);
        setXUrl(result.settings.xUrl);
      }
      setContactsEditing(false);
      setToast('Kontak tersimpan');
    } catch (error) {
      setToast(error.message || 'Pengaturan gagal disimpan.');
    } finally {
      setSettingsSaving(false);
    }
  };
  const savePersonalization = async () => {
    setSettingsSaving(true);
    try {
      const response = await fetch('/api/settings', { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(personalizationDraft) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Personalisasi gagal disimpan.');
      if (result.settings) {
        setHomeGreeting(result.settings.homeGreeting || 'Selamat datang di Locuzs 👋');
        setHomeGreetingMode(result.settings.homeGreetingMode || 'auto');
        setHomeGreetingDescription(result.settings.homeGreetingDescription || '');
      }
      setPersonalizationEditing(false);
      setToast('Personalisasi greeting tersimpan');
    } catch (error) { setToast(error.message || 'Personalisasi gagal disimpan.'); }
    finally { setSettingsSaving(false); }
  };
  const savePaymentSettings = async (draft = { orderWhatsApp, qrisImage, orderGreeting }) => {
    setSettingsSaving(true);
    try {
      const response = await fetch('/api/settings', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Pengaturan gagal disimpan.');
      if (result.settings) {
        setOrderWhatsApp(result.settings.orderWhatsApp || '6281234567890');
        setQrisImage(result.settings.qrisImage || '');
        setOrderGreeting(result.settings.orderGreeting || 'Halo Locuzs! Saya ingin konfirmasi pesanan:');
      }
      setPaymentEditing(false);
      setToast('Pengaturan pembayaran tersimpan');
    } catch (error) {
      setToast(error.message || 'Pengaturan gagal disimpan.');
    } finally {
      setSettingsSaving(false);
    }
  };
  const goHome = () => { setPage('home'); if (window.location.hash) window.location.hash = ''; window.history.pushState({ page: 'home', checkoutMode: 'choice' }, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goTestimonials = () => { setPage('testimonials'); window.history.pushState({ page: 'testimonials', checkoutMode: 'choice' }, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goGuidePage = () => { setPage('cara-order'); window.history.pushState({ page: 'cara-order', checkoutMode: 'choice' }, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goTermsPage = () => { setPage('syarat'); window.history.pushState({ page: 'syarat', checkoutMode: 'choice' }, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goSidebarMenu = (target) => {
    setShowSidebar(false);
    if (target === 'home') { goHome(); return; }
    if (target === 'cara-order') { goGuidePage(); return; }
    if (target === 'syarat') { goTermsPage(); return; }
    if (target === 'testimoni') { goTestimonials(); return; }
    if (target === 'kontak') {
      setPage('home');
      if (window.location.hash) window.location.hash = '';
      window.history.pushState({ page: 'home', checkoutMode: 'choice' }, '');
      window.setTimeout(() => document.getElementById('kontak')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 160);
    }
  };
  const adminMenuItems = [
    { id: 'products', label: 'Katalog pricelist', Icon: ListIcon, count: products.length },
    { id: 'categories', label: 'Kelola kategori', Icon: GridIcon, count: Object.values(categoryVisibility || {}).filter((value) => value !== false).length },
    { id: 'slides', label: 'Carousel banner', Icon: ColumnsIcon, count: slides.length },
    { id: 'testimonials', label: 'Testimoni', Icon: HeartIcon, count: adminTestimonials.length },
    { id: 'suppliers', label: 'Supplier', Icon: MoreCategoryIcon, count: suppliers.length },
    { id: 'rekap', label: 'Rekap pesanan', Icon: ListIcon, count: rekapOrders.length },
    { id: 'paymentProofs', label: 'Cek bukti', Icon: ListIcon, count: paymentProofs.length },
    { id: 'account', label: 'Personalisasi', Icon: GearIcon },
  ];
  const closeAdminMenu = () => setShowAdminMenu(false);
  const productName = (id) => products.find((p) => String(p.id) === String(id))?.name || `Produk #${id}`;
  const supplierName = (id) => suppliers.find((s) => String(s.id) === String(id))?.name || `Supplier #${id}`;
  const suppliersForProduct = (productId) => suppliers.filter((s) => (s.productIds || []).map(String).includes(String(productId)));
  const openSupplierModal = (supplier = null) => {
    if (supplier) {
      setSupplierDraft({ name: supplier.name || '', productIds: (supplier.productIds || []).map(String), description: supplier.description || '' });
      setEditingSupplier(supplier);
    } else {
      setSupplierDraft({ name: '', productIds: [], description: '' });
      setEditingSupplier({ id: Date.now() });
    }
  };
  const saveSupplier = async () => {
    if (!editingSupplier) return;
    if (!supplierDraft.name.trim()) { setToast('Nama supplier wajib diisi.'); return; }
    const exists = suppliers.some((s) => String(s.id) === String(editingSupplier.id));
    const payload = {
      name: supplierDraft.name.trim(),
      productIds: supplierDraft.productIds.map((v) => (isNaN(Number(v)) ? v : Number(v))),
      description: supplierDraft.description.trim(),
    };
    try {
      const response = await fetch('/api/suppliers', {
        method: exists ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exists ? { id: editingSupplier.id, ...payload } : payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Supplier gagal disimpan.');
      const saved = result.supplier;
      setSuppliers((prev) => exists
        ? prev.map((s) => (String(s.id) === String(saved.id) ? saved : s))
        : [...prev, saved]);
      setEditingSupplier(null);
      setToast('Supplier tersimpan');
    } catch (error) {
      setToast(error.message || 'Supplier gagal disimpan.');
    }
  };

  useEffect(() => {
    if (!editingSupplier) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [editingSupplier]);

  useEffect(() => {
    if (!supplierProductDropdownOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setSupplierProductDropdownOpen(false); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [supplierProductDropdownOpen]);


  const deleteSupplier = (id) => askConfirm({ title: 'Hapus supplier?', message: 'Supplier akan dihapus dari daftar.', confirmLabel: 'Hapus supplier', action: async () => {
    try {
      const response = await fetch('/api/suppliers', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Supplier gagal dihapus.');
      setSuppliers((prev) => prev.filter((s) => String(s.id) !== String(id)));
      setToast('Supplier berhasil dihapus');
    } catch (error) {
      setToast(error.message || 'Supplier gagal dihapus.');
    }
  } });
  const handleRekapProductChange = (value) => {
    const available = suppliersForProduct(value);
    if (available.length === 1) {
      setRekapDraft((prev) => ({ productId: value, supplierId: String(available[0].id), qty: prev.qty || 1 }));
    } else {
      setRekapDraft((prev) => ({ productId: value, supplierId: available.some((s) => String(s.id) === prev.supplierId) ? prev.supplierId : '', qty: prev.qty || 1 }));
    }
  };
  const openRekapModal = (order = null) => {
    setRekapProductQuery('');
    setRekapSupplierQuery('');
    setRekapProductDropdownOpen(false);
    setRekapSupplierDropdownOpen(false);
    if (order) {
      setRekapDraft({ productId: String(order.productId), supplierId: String(order.supplierId), qty: order.qty || 1 });
      setEditingRekap(order);
    } else {
      setRekapDraft({ productId: '', supplierId: '', qty: 1 });
      setEditingRekap({ id: Date.now() });
    }
  };
  const saveRekap = async () => {
    if (!editingRekap) return;
    if (!rekapDraft.productId || !rekapDraft.supplierId) { setToast('Produk dan supplier wajib dipilih.'); return; }
    const exists = rekapOrders.some((o) => String(o.id) === String(editingRekap.id));
    const payload = {
      productId: Number(rekapDraft.productId),
      supplierId: Number(rekapDraft.supplierId),
      qty: Math.max(1, Number(rekapDraft.qty) || 1),
    };
    try {
      const response = await fetch('/api/rekap', {
        method: exists ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exists ? { id: editingRekap.id, ...payload } : payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Rekap gagal disimpan.');
      const saved = result.order;
      setRekapOrders((prev) => exists
        ? prev.map((o) => (String(o.id) === String(saved.id) ? saved : o))
        : [saved, ...prev]);
      setEditingRekap(null);
      setToast('Rekap tersimpan');
    } catch (error) {
      setToast(error.message || 'Rekap gagal disimpan.');
    }
  };
  const deleteRekap = (id) => askConfirm({ title: 'Hapus rekap?', message: 'Data rekap akan dihapus.', confirmLabel: 'Hapus rekap', action: async () => {
    try {
      const response = await fetch('/api/rekap', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Rekap gagal dihapus.');
      setRekapOrders((prev) => prev.filter((o) => String(o.id) !== String(id)));
      setToast('Rekap berhasil dihapus');
    } catch (error) {
      setToast(error.message || 'Rekap gagal dihapus.');
    }
  } });
  const deletePaymentProof = (id) => askConfirm({ title: 'Hapus bukti?', message: 'Data bukti pembayaran akan dihapus.', confirmLabel: 'Hapus bukti', action: async () => {
    try {
      const response = await fetch('/api/paymentProofs', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Bukti gagal dihapus.');
      setPaymentProofs((prev) => prev.filter((item) => String(item.id) !== String(id)));
      setViewingPaymentProof(null);
      setToast('Bukti berhasil dihapus');
    } catch (error) {
      setToast(error.message || 'Bukti gagal dihapus.');
    }
  } });
  const exportRekapXlsx = () => {
    const data = rekapOrders.map((o, i) => {
      const product = products.find((p) => String(p.id) === String(o.productId));
      const price = product?.price || 0;
      const qty = o.qty || 1;
      return {
        'No': i + 1,
        'Tanggal': new Date(o.createdAt).toLocaleString('id-ID'),
        'Nama Produk': productName(o.productId),
        'Nama Supplier': supplierName(o.supplierId),
        'Total Product (Jumlah)': qty,
        'Harga Satuan': price,
        'Total Harga': price * qty,
      };
    });
    const ws = XLSX.utils.json_to_sheet(data);
    ws['!cols'] = [
      { wch: 6 }, { wch: 22 }, { wch: 28 }, { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
    ];
    const headerCells = Object.keys(data[0] || {}).map((_, ci) => XLSX.utils.encode_cell({ r: 0, c: ci }));
    headerCells.forEach((cell) => {
      if (ws[cell]) {
        ws[cell].s = { font: { bold: true, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: 'A568C3' } }, alignment: { horizontal: 'center' } };
      }
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rekap Pesanan');
    XLSX.writeFile(wb, 'rekap-pesanan.xlsx');
  };
  const storeGreeting = (() => {
    if (homeGreetingMode !== 'auto') return homeGreeting || 'Selamat datang di Locuzs 👋';
    const hour = Number(new Intl.DateTimeFormat('en-US', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date()));
    const salutation = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';
    return `${salutation}, selamat datang di Locuzs 👋`;
  })();
  const adminGreeting = (() => {
    const hour = new Date().getHours();
    const salutation = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';
    return `${salutation}, admin Locuzs! ❤️`;
  })();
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
  const handleGoogleLogin = async () => {
    setLoginError('');
    setLoginBusy(true);
    try {
      const origin = window.location.origin;
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${origin}/#admin`,
        errorCallbackURL: `${origin}/?googleError=1`,
      });
    } catch (error) {
      setLoginError(error.message || 'Login Google tidak dapat dimulai. Coba lagi.');
      setLoginBusy(false);
    }
  };
  const handleAdminLogout = async () => {
    await authClient.signOut();
    setAdminAccess(false);
    setPage('home');
    setToast('Berhasil keluar dari akun admin');
  };
  const goCart = () => { setPage('cart'); window.history.pushState({ page: 'cart', checkoutMode: 'choice' }, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goCheckout = () => { if (!cartItems.length) return; setCheckoutMode('choice'); setPage('checkout'); window.history.pushState({ page: 'checkout', checkoutMode: 'choice' }, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleProofUpload = (e) => { const file=e.target.files?.[0]; if(!file)return; setProofFile(file); setProofPreview(URL.createObjectURL(file)); };
  const whatsappNumber = (value) => String(value || '').replace(/\D/g, '');
  const whatsappUrl = (value) => `https://wa.me//${whatsappNumber(value)}`;
  const sendOrderWhatsApp = async (e) => {
    e.preventDefault();
    if (!proofFile) { setToast('Bukti pembayaran wajib diupload.'); return; }
    const adminNumber = whatsappNumber(orderWhatsApp);
    if (!adminNumber) { setToast('Nomor WhatsApp admin belum diatur.'); return; }
    try {
      setOrderSubmitting(true);
      const proofImage = await prepareTestimonialPhoto(proofFile);
      const response = await fetch('/api/paymentProofs', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems.map((p) => ({ name: p.name, variant: p.variant, qty: p.qty, price: p.price * p.qty })),
          total,
          proofImage,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Bukti pembayaran gagal disimpan.');
      const paymentCode = result.proof?.paymentCode || '-';
      const greeting = (orderGreeting || 'Halo Locuzs! Saya ingin konfirmasi pesanan:').trim();
      const lineBreak = String.fromCharCode(10);
      const cleanPrice = (value) => rupiah(value).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
      const itemDetails = cartItems.map((product, index) => {
        const productName = [product.name, product.variant].filter(Boolean).join(' ').trim() || '-';
        const quantity = Number(product.qty) > 1 ? ` (x${product.qty})` : '';
        return `*${index + 1}. ${productName}${quantity}*`;
      });
      const timestamp = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(new Date());
      const message = [
        greeting,
        '',
        `Kode pembayaran: *${paymentCode}*`,
        '',
        'Rincian Pesanan:',
        ...itemDetails,
        '',
        `*TOTAL: ${cleanPrice(total)}*`,
        '',
        `Pembayaran dilakukan melalui QRIS dan pesanan dikirim kepada admin pada ${timestamp} WIB.`,
      ].join(lineBreak);
      const whatsappOrderUrl = `${whatsappUrl(orderWhatsApp)}?text=${encodeURIComponent(message)}`;
      window.open(whatsappOrderUrl, '_blank', 'noopener,noreferrer');
      setPendingWhatsappOrder({ url: whatsappOrderUrl, message, paymentCode, confirmed: false });
      setPaymentProofs((prev) => [result.proof, ...prev]);
      setToast('Bukti pembayaran tersimpan. Kirim pesan WhatsApp untuk konfirmasi.');
    } catch (error) {
      setToast(error.message || 'Bukti pembayaran gagal disimpan.');
    } finally {
      setOrderSubmitting(false);
    }
  };
  const askAdminWhatsApp = () => { const lines=['Halo Admin Locuzs! Saya ingin bertanya mengenai pesanan ini:','',...cartItems.map(p=>`- ${p.name} (${p.variant}) x${p.qty} = ${rupiah(p.price*p.qty)}`),'',`Subtotal: ${rupiah(subtotal)}`,`Total: ${rupiah(total)}`,'','Apakah produk/paket tersebut masih tersedia? Saya juga ingin bertanya lebih lanjut sebelum melakukan checkout.']; const message=encodeURIComponent(lines.join('\\n')); window.open(`${whatsappUrl(orderWhatsApp)}?text=${message}`,'_blank','noopener,noreferrer'); };

  const refreshPublicTestimonials = async () => {
    try {
      const response = await fetch('/api/testimonials', { cache: 'no-store' });
      if (!response.ok) throw new Error('Testimoni publik gagal diperbarui.');
      const result = await response.json();
      setTestimonials(Array.isArray(result?.testimonials) ? result.testimonials : []);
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


  const askConfirm = (options) => setConfirmDialog(options);
  const buildInviteUrl = (token) => `${window.location.origin}${window.location.pathname.replace(/index\.html$/, '')}#ulasan/${token}`;
  const copyInviteLink = async (invite) => {
    const link = buildInviteUrl(invite.token);
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const field = document.createElement('textarea');
      field.value = link;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      try { document.execCommand('copy'); } catch { /* clipboard tidak tersedia */ }
      document.body.removeChild(field);
    }
    setCopiedToken(invite.token);
    window.setTimeout(() => setCopiedToken((current) => (current === invite.token ? '' : current)), 2000);
  };
  const shareInviteWhatsApp = (invite) => {
    const text = `Halo${invite.label ? ` ${invite.label}` : ''}! Terima kasih sudah berbelanja di Locuzs. Boleh bagikan pengalamanmu lewat link berikut? ${buildInviteUrl(invite.token)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };
  const createInvite = async () => {
    if (!inviteModal) return;
    setInviteSaving(true);
    try {
      const response = await fetch('/api/testimonial-invites', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expiresInDays: Number(inviteModal.expiresInDays) || 14 }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result?.invite) throw new Error(result?.message || 'Link testimoni gagal dibuat.');
      setInvites((items) => [result.invite, ...items]);
      setInviteModal((current) => ({ ...(current || {}), created: result.invite }));
      setToast('Link testimoni berhasil dibuat');
    } catch (error) {
      setToast(error.message || 'Link testimoni gagal dibuat.');
    } finally {
      setInviteSaving(false);
    }
  };
  const revokeInvite = async (invite) => {
    try {
      const response = await fetch('/api/testimonial-invites', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: invite.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Link testimoni gagal dicabut.');
      setInvites((items) => items.filter((item) => String(item.id) !== String(invite.id)));
      setToast('Link testimoni dicabut');
    } catch (error) {
      setToast(error.message || 'Link testimoni gagal dicabut.');
    }
  };
  const saveAccount = async () => {
    if (newPassword && newPassword.length < 8) {
      setToast('Password baru minimal 8 karakter');
      return;
    }
    setAccountSaving(true);
    try {
      const response = await fetch('/api/admin/account', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: accountName,
          email: accountEmail,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Akun gagal diperbarui.');
      if (result.user) {
        setAccountName(result.user.name || '');
        setAccountEmail(result.user.email || '');
      }
      setCurrentPassword('');
      setNewPassword('');
      setAccountEditing(false);
      setToast('Akun admin diperbarui');
    } catch (error) {
      setToast(error.message || 'Akun gagal diperbarui.');
    } finally {
      setAccountSaving(false);
    }
  };

  const Summary = ({ compact = false }) => <aside className={`order-summary ${compact ? 'compact' : ''}`}><div className="summary-lines"><div><span>Jumlah item</span><b>{totalQty}</b></div><div><span>Subtotal</span><b>{rupiah(subtotal)}</b></div></div><div className="summary-total"><span>Total pembayaran</span><strong>{rupiah(total)}</strong></div></aside>;

  if (page === 'review') return <TestimonialReviewPage token={reviewToken} />;

  const inAdminPanel = page === 'admin' && Boolean(adminAccess) && Boolean(authSession?.user);

  return <>
    <main className="app-shell">
    <div className="ambient ambient-one" aria-hidden="true" /><div className="ambient ambient-two" aria-hidden="true" />
    <img className="cloud cloud-top reveal" src={cloudTopImg} alt="" aria-hidden="true" />
    <header className="topbar reveal"><div className="topbar-lead">{!inAdminPanel && <button type="button" className="icon-btn nav-menu-btn" aria-label="Buka menu" aria-haspopup="dialog" aria-expanded={showSidebar} aria-controls="app-sidebar" onClick={() => setShowSidebar(true)}><SidebarIcon className="icon" /></button>}<button className="brand-mark brand-button" onClick={goHome}><BrandStar className="brand-star" /><span>locuzs store</span></button></div><div className="top-actions">{page === 'admin' && adminAccess && authSession?.user ? <div className="admin-menu-root"><button type="button" className={`icon-btn admin-menu-btn ${showAdminMenu ? 'is-open' : ''}`} aria-label="Menu pengaturan admin" aria-haspopup="menu" aria-expanded={showAdminMenu} onClick={() => setShowAdminMenu((open) => !open)}><SidebarIcon className="icon" /></button>{showAdminMenu && <><div className="admin-menu-scrim" aria-hidden="true" onClick={closeAdminMenu} /><div className="admin-menu" role="menu" aria-label="Pengaturan admin"><span className="admin-menu-heading">Pengaturan</span>{adminMenuItems.map(({ id, label, Icon, count }) => <button key={id} type="button" role="menuitem" className={`admin-menu-item ${adminTab === id ? 'is-active' : ''}`} onClick={() => { setAdminTab(id); closeAdminMenu(); }}><span className="admin-menu-icon"><Icon /></span><span className="admin-menu-label">{label}</span>{typeof count === 'number' && <b className="admin-menu-count">{count}</b>}</button>)}<span className="admin-menu-divider" /><button type="button" role="menuitem" className="admin-menu-item" onClick={() => { closeAdminMenu(); goHome(); }}><span className="admin-menu-icon"><ExternalLinkIcon /></span><span className="admin-menu-label">Lihat toko</span></button><button type="button" role="menuitem" className="admin-menu-item is-danger" onClick={() => { closeAdminMenu(); handleAdminLogout(); }}><span className="admin-menu-icon"><ArrowRightIcon /></span><span className="admin-menu-label">Keluar akun</span></button></div></>}</div> : <button className="icon-btn cart-btn" aria-label="Keranjang" onClick={goCart}><CartIcon className="icon" />{totalQty > 0 && <b>{totalQty}</b>}</button>}<button className={`theme-toggle ${theme === 'dark' ? 'is-dark' : ''}`} role="switch" aria-checked={theme === 'dark'} aria-label="Toggle dark mode" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}><span className="theme-toggle-track"><span className="theme-toggle-thumb">{theme === 'dark' ? <MoonIcon /> : <SunIcon />}</span></span></button></div>    </header>
    {showSidebar && !inAdminPanel && <div className="sidebar-layer">
      <div className="sidebar-scrim" aria-hidden="true" onClick={() => setShowSidebar(false)} />
      <aside id="app-sidebar" className="app-sidebar" role="dialog" aria-modal="true" aria-labelledby="app-sidebar-title">
        <div className="sidebar-head">
          <div><span className="heading-kicker">LOCUZS MENU</span><h2 id="app-sidebar-title">Jelajahi toko</h2></div>
          <button type="button" className="sidebar-close" onClick={() => setShowSidebar(false)} aria-label="Tutup menu"><CloseIcon /></button>
        </div>
        <nav className="sidebar-nav" aria-label="Menu utama">
          <button type="button" className="sidebar-link" onClick={() => goSidebarMenu('home')}><span className="sidebar-link-icon"><SparkleFour /></span><span>Home</span><ChevronIcon className="sidebar-link-arrow" /></button>
          <button type="button" className="sidebar-link" onClick={() => goSidebarMenu('cara-order')}><span className="sidebar-link-icon"><ListIcon /></span><span>Cara Order</span><ChevronIcon className="sidebar-link-arrow" /></button>
          <button type="button" className="sidebar-link" onClick={() => goSidebarMenu('syarat')}><span className="sidebar-link-icon"><GridIcon /></span><span>Syarat &amp; Ketentuan</span><ChevronIcon className="sidebar-link-arrow" /></button>
          <button type="button" className="sidebar-link" onClick={() => goSidebarMenu('testimoni')}><span className="sidebar-link-icon"><HeartIcon /></span><span>Testimoni</span><ChevronIcon className="sidebar-link-arrow" /></button>
          <button type="button" className="sidebar-link" onClick={() => goSidebarMenu('kontak')}><span className="sidebar-link-icon"><WhatsAppIcon /></span><span>Kontak</span><ChevronIcon className="sidebar-link-arrow" /></button>
        </nav>
        <p className="sidebar-note">Locuzs • pastel storefront</p>
      </aside>
    </div>}
    {page === 'home' && <>
      <section className="hero-section reveal" aria-label="Promo utama">
        <div className="hero-shell">
          <div className="carousel-stage">{slides.map((item,index) => { const position = index === slide ? 'active' : index === (slide+1)%slides.length ? 'right' : 'left'; return <article key={index} className={`hero-card ${item.tone} ${position}`} aria-hidden={index !== slide}><img className="hero-art" src={getImageSrc(item.image)} alt="Banner promo" /></article>;})}</div>
          <div className="hero-intro" aria-label="Tentang Locuzs">
            <h2>{storeGreeting}</h2>
            <p>{homeGreetingDescription}</p>
            <span className="hero-intro-art" aria-hidden="true">
              <span className="intro-art-dots" />
              <span className={`hero-intro-sky ${theme === 'dark' ? 'is-moon' : 'is-sun'}`}>
                {theme === 'dark' ? <GreetingMoon /> : <>
                  <GreetingSun />
                  <span className="greeting-sun-cloud greeting-sun-cloud-back" aria-hidden="true" />
                  <span className="greeting-sun-cloud greeting-sun-cloud-front" aria-hidden="true" />
                </>}
              </span>
            </span>
          </div>
        </div>
      </section>
      <section className="promos reveal" aria-label="Panduan pembelian dan testimoni pelanggan">
        <article className="promo promo-cream promo-guide" role="button" tabIndex={0} onClick={goGuidePage} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();goGuidePage();}}} aria-label="Buka halaman cara order">
          <div className="binder-rings" aria-hidden="true"><i/><i/><i/><i/></div>
          <div className="promo-copy"><span className="promo-kicker">SHOPPING GUIDE</span><h2>Panduan<br/>Pembelian</h2><p>Ketuk untuk melihat langkah pembelian.</p></div>
          <button type="button" className="promo-arrow" onClick={event=>{event.stopPropagation();goGuidePage();}} aria-label="Buka halaman cara order"><ChevronIcon/></button>
        </article>
        <article className="promo promo-pink promo-testimonials" aria-label="Testimoni pelanggan">
          <span className="bookmark-tab" aria-hidden="true" />
          <div className="promo-copy testimonial-empty">
            <span className="promo-kicker">CUSTOMER STORIES</span>
            <h2>Testimoni<br />Pelanggan</h2>
            <p>Cerita pelanggan Locuzs yang sudah ditinjau admin.</p>
          </div>
          <button type="button" className="promo-arrow" onClick={goTestimonials} aria-label="Buka halaman testimoni"><ChevronIcon /></button>
        </article>
      </section>
      <section className="catalog-section"><div className="catalog-search-row reveal"><label className="search"><SparkleFour className="search-star" color="#ffde86" outline="#f6c25f" /><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search for products..." aria-label="Cari produk" /><SearchIcon className="search-icon" /></label><div className="view-switch"><button className={view==='grid'?'view-btn selected':'view-btn'} onClick={()=>setView('grid')} aria-label="Tampilan kisi"><GridIcon /></button><button className={view==='list'?'view-btn selected':'view-btn'} onClick={()=>setView('list')} aria-label="Tampilan daftar"><ListIcon /></button></div></div><nav className="category-bar reveal" aria-label="Kategori produk">
        <div className="category-track">
          <button type="button" className={selectedCategory==='all'?'category-chip active':'category-chip'} onClick={()=>setSelectedCategory('all')}><CategoryAllIcon />Semua</button>
          {staticCategories.filter(({id})=>categoryVisibility[id]!==false).map(({id,label,Icon})=><button type="button" key={id} className={selectedCategory===id?'category-chip active':'category-chip'} onClick={()=>setSelectedCategory(id)}><Icon />{label}</button>)}
        </div>
      </nav><div className="title-row reveal" id="catalog"><ShopArt className="shop-art" /><h2>Our Products</h2><span className="title-rays"><i/><i/><i/></span></div><section className={`products ${view}`}>{visibleProducts.map(p=><article className="product reveal" key={p.id}><div className="product-media"><span className="product-category" style={{ background: "#fff5fa", border: "1px solid #ffc4e1", color: "#d76da8" }}><span className="product-category-icon">{(staticCategories.find((category)=>category.id===normalizeCategoryId(p.category)) || staticCategories[staticCategories.length - 1]).Icon && (() => { const CategoryIcon = (staticCategories.find((category)=>category.id===normalizeCategoryId(p.category)) || staticCategories[staticCategories.length - 1]).Icon; return <CategoryIcon />; })()}</span><span>{(staticCategories.find((category)=>category.id===normalizeCategoryId(p.category)) || staticCategories[staticCategories.length - 1]).label}</span></span><img src={getImageSrc(p.image)} alt={p.name}/><span className="heart liked" aria-hidden="true"><HeartIcon filled /></span></div><div className="product-info">{view === "list" && <><span className="product-category list-product-category" style={{ background: "#fff5fa", border: "1px solid #ffc4e1", color: "#d76da8" }}>{(() => { const productCategory = staticCategories.find((item) => item.id === normalizeCategoryId(p.category)) || staticCategories[staticCategories.length - 1]; const CategoryIcon = productCategory.Icon; return <><span className="product-category-icon"><CategoryIcon /></span><span>{productCategory.label}</span></>; })()}</span><span className="heart liked list-product-like" aria-hidden="true"><HeartIcon filled /></span></>}<h3>{view === "grid" && p.name.length > 14 ? `${p.name.slice(0, 14)}...` : p.name}</h3><div className="product-price-row"><div className="product-price-copy"><strong className="price">mulai {rupiah(getStartingPrice(p))}</strong><small className="variant-count">Tersedia ({Array.isArray(p.variants) ? p.variants.length : 0} varian)</small></div>{view === "list" ? <div className="product-actions"><span className={`stock-status ${normalizeStockStatus(p.stockStatus).toLowerCase()}`}><span className="stock-label">stok</span><span className="stock-value">{normalizeStockStatus(p.stockStatus)}</span></span><button className="buy" onClick={()=>openProductOptions(p)}><CartIcon className="buy-cart"/>Tambah ke cart</button></div> : <span className={`stock-status ${normalizeStockStatus(p.stockStatus).toLowerCase()}`}><span className="stock-label">stok</span><span className="stock-value">{normalizeStockStatus(p.stockStatus)}</span></span>}</div>{view !== "list" && <button className="buy" onClick={()=>openProductOptions(p)}><CartIcon className="buy-cart"/>Tambah ke cart</button>}</div></article>)}{visibleProducts.length===0&&<p className="empty">Produk tidak ditemukan. Coba kata kunci lain.</p>}</section></section>
      <footer className="site-footer reveal" id="kontak" aria-label="Kontak Locuzs">
        <div className="site-footer-contact">
          <div className="footer-contact-copy"><span className="footer-kicker">LET'S CONNECT</span><h2>Ada yang ingin ditanyakan?</h2><p>Hubungi admin untuk info produk, ketersediaan, atau bantuan pesanan.</p></div>
          <div className="footer-contact-row">
            <a className="footer-contact-card is-whatsapp" href={`${whatsappUrl(adminWhatsApp)}?text=${encodeURIComponent('Halo Admin Locuzs! Saya ingin bertanya mengenai produk.')}`} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp admin">
              <span className="footer-contact-icon"><WhatsAppIcon /></span><span className="footer-contact-meta"><b>WhatsApp</b><small>{whatsappHandle}</small></span>
            </a>
            <a className="footer-contact-card is-x" href={xUrl} target="_blank" rel="noopener noreferrer" aria-label="Kunjungi X (Twitter) Locuzs">
              <span className="footer-contact-icon"><XIcon /></span><span className="footer-contact-meta"><b>X (Twitter)</b><small>@locuzs</small></span>
            </a>
          </div>
        </div>
      </footer>
    </>}

    {page === 'testimonials' && <section className="testimonials-page flow-page">
      <div className="page-heading testimonials-heading">
        <span className="heading-kicker">REAL STORIES, REAL EXPERIENCES</span>
        <h1>Cerita dari pelanggan <span><HeartIcon className="inline-heart" /></span></h1>
        <p>Pengalaman yang dibagikan pelanggan Locuzs. Lihat ulasan pelanggan yang telah dipublikasikan oleh admin Locuzs.</p>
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
                  <div className="testimonial-card-meta"><b>{item.name}</b><time>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}) : 'Pelanggan Locuzs'}</time></div>
                </div>
              </article>)}
            </div>
          ) : <div className="testimonial-page-empty"><span><HeartIcon className="inline-heart" /></span><b>Belum ada testimoni yang dipublikasikan</b><p>Testimoni yang ditambahkan oleh admin akan ditampilkan di sini.</p></div>}
        </section>

      </div>
    </section>}

    {page === 'cara-order' && <section className="guide-page flow-page">
      <div className="page-heading guide-page-heading">
        <span className="heading-kicker">SHOPPING GUIDE</span>
        <h1>Cara Order</h1>
        <p>Cara order di Locuzs Store</p>
      </div>
      <div className="guide-page-card">
        <div className="guide-page-card-head">
          <span className="heading-kicker">LANGKAH PEMBELIAN</span>
        </div>
        <ol className="guide-steps guide-page-steps">
          <li><span>01</span><div><b>Pilih layanan dan paket</b><p>Buka pricelist, telusuri layanan yang kamu butuhkan, lalu ketuk paket dengan durasi yang paling sesuai. Kamu bisa menambahkan lebih dari satu paket ke keranjang sebelum melanjutkan ke checkout.</p></div></li>
          <li><span>02</span><div><b>Bayar melalui QRIS</b><p>Setelah pesanan dikonfirmasi, scan kode QRIS yang muncul dan selesaikan pembayaran sesuai nominalnya. Simpan tangkapan layar bukti bayar, lalu kirimkan ke admin lewat WhatsApp agar pesananmu bisa segera diproses.</p></div></li>
          <li><span>03</span><div><b>Terima akunmu</b><p>Admin akan memeriksa pembayaran dan memproses pesanan sesuai urutan yang masuk. Begitu siap, detail akun dikirim langsung ke kamu lengkap dengan panduan login, durasi pemakaian, dan informasi garansi.</p></div></li>
        </ol>
        <button type="button" className="primary-action guide-page-action" onClick={goHome}>Mulai belanja <span><HeartIcon className="inline-heart" /></span></button>
      </div>
    </section>}

    {page === 'syarat' && <section className="terms-page flow-page">
      <div className="page-heading terms-page-heading">
        <span className="heading-kicker">TERMS &amp; CONDITIONS</span>
        <h1>Syarat &amp; Ketentuan</h1>
        <p>Ketentuan yang berlaku untuk setiap pesanan di Locuzs Store.</p>
      </div>
      <div className="terms-page-body">
        <ol className="terms-numbered-list">
          <li><p>Pesanan diproses sesuai urutan yang masuk. Saat antrean sedang ramai, mohon bersabar — kami tidak melompati antrean untuk siapa pun.</p></li>
          <li><p>Pembayaran dilakukan penuh di awal sebelum pesanan diproses. Kirimkan bukti transfer yang jelas dan terbaca kepada admin agar pesananmu langsung dicatat.</p></li>
          <li><p>Masa aktif paket 1 bulan tidak selalu genap 30 hari. Pemakaian 25–30 hari sudah dihitung sebagai satu bulan penuh.</p></li>
          <li><p>Kami tidak menerima rush order. Waktu pengerjaan normal berkisar 10–30 menit setelah pembayaran dikonfirmasi, tergantung antrean dan ketersediaan stok.</p></li>
          <li><p>Garansi standar berlaku 3×24 jam sejak akun diterima, sedangkan pembelian massal 7×24 jam. Masa garansi mengikuti jenis paket yang kamu pilih.</p></li>
          <li><p>Dengan melakukan pemesanan, kamu dianggap telah membaca, memahami, dan menyetujui seluruh syarat dan ketentuan yang berlaku di Locuzs Store.</p></li>
        </ol>
        <aside className="terms-warning-card" role="note" aria-label="Catatan penting sebelum order">
          <div className="terms-warning-head">
            <span className="terms-warning-badge" aria-hidden="true"><AlertIcon /></span>
            <div className="terms-warning-copy">
              <span className="heading-kicker">CATATAN PENTING</span>
              <h2>Perhatikan sebelum order</h2>
              <p>Supaya pesanan dan garansimu tetap aman, pastikan dua hal berikut kamu penuhi.</p>
            </div>
          </div>
          <ul className="terms-warning-list">
            <li><span className="terms-warning-mark" aria-hidden="true">1</span><div><b>Login wajib 1×24 jam</b><p>Segera masuk ke akun setelah detailnya kamu terima. Akun yang tidak login dalam 24 jam dianggap sudah diterima.</p></div></li>
            <li><span className="terms-warning-mark" aria-hidden="true">2</span><div><b>No screenshot, no garansi</b><p>Setiap kendala wajib disertai screenshot akun dan bukti pesanan. Tanpa bukti tersebut, klaim garansi tidak dapat kami proses.</p></div></li>
          </ul>
        </aside>
        <section className="terms-faq" aria-label="Pertanyaan yang sering diajukan">
          <details className="terms-faq-item">
            <summary><span className="terms-faq-index">01</span><b>Cara pemesanan</b><ChevronIcon className="terms-faq-arrow" /></summary>
            <div className="terms-faq-answer">
              <ol>
                <li>Pilih layanan dan paket di pricelist, lalu hubungi admin lewat WhatsApp untuk mengonfirmasi ketersediaan.</li>
                <li>Pesanan dianggap sah setelah pembayaran via QRIS diterima dan bukti bayar dikirim ke admin.</li>
                <li>Akun atau layanan dikirim setelah pembayaran dikonfirmasi. Waktu proses menyesuaikan antrean, stok, dan jam operasional.</li>
              </ol>
            </div>
          </details>
          <details className="terms-faq-item">
            <summary><span className="terms-faq-index">02</span><b>Harga &amp; pembayaran</b><ChevronIcon className="terms-faq-arrow" /></summary>
            <div className="terms-faq-answer"><p>Harga yang berlaku adalah harga pada saat pesanan dibuat. Harga dapat berubah sewaktu-waktu tanpa pemberitahuan sebelumnya, dan seluruh pembayaran dilakukan melalui QRIS.</p></div>
          </details>
          <details className="terms-faq-item">
            <summary><span className="terms-faq-index">03</span><b>Jenis akun</b><ChevronIcon className="terms-faq-arrow" /></summary>
            <div className="terms-faq-answer"><p>Akun <b>Sharing</b> digunakan bersama pengguna lain, jadi jangan mengubah password, email, atau profil akun. Akun <b>Private</b> hanya untukmu dan boleh dipakai sesuai durasi paket yang dibeli.</p></div>
          </details>
          <details className="terms-faq-item">
            <summary><span className="terms-faq-index">04</span><b>Garansi &amp; kendala akun</b><ChevronIcon className="terms-faq-arrow" /></summary>
            <div className="terms-faq-answer"><p>Masa garansi mengikuti jenis paket dan masa aktif yang dibeli. Jika akun bermasalah selama masa garansi, hubungi admin dengan menyertakan bukti serta detail pesanan. Garansi tidak berlaku bila akun diubah, dipindahtangankan, atau digunakan melanggar aturan platform.</p></div>
          </details>
          <details className="terms-faq-item">
            <summary><span className="terms-faq-index">05</span><b>Refund &amp; pembatalan</b><ChevronIcon className="terms-faq-arrow" /></summary>
            <div className="terms-faq-answer"><p>Pesanan yang sudah dikirim tidak dapat dibatalkan atau di-refund, kecuali terjadi kesalahan dari pihak kami. Pengajuan refund wajib disertai bukti yang jelas.</p></div>
          </details>
          <details className="terms-faq-item">
            <summary><span className="terms-faq-index">06</span><b>Tanggung jawab pembeli</b><ChevronIcon className="terms-faq-arrow" /></summary>
            <div className="terms-faq-answer"><p>Pembeli bertanggung jawab penuh atas penggunaan akun yang dibeli dan wajib mengikuti aturan masing-masing platform. Locuzs Store tidak bertanggung jawab atas penyalahgunaan akun setelah pesanan diterima.</p></div>
          </details>
        </section>
      </div>
    </section>}

    {page === 'login' && <section className="admin-login-page flow-page">
      <div className="login-card">
        <div className="binder-rings" aria-hidden="true"><i/><i/><i/><i/></div>
        <span className="bookmark-tab bookmark-tab-login" aria-hidden="true" />
        <button className="login-back" type="button">LOCUSZ CONTROL CENTER</button>
        <p className="login-intro">Masuk menggunakan akun administrator untuk mengelola toko.</p>
        {!loginError && !authPending && authSession?.user && !adminAccess && <p className="login-error" role="alert">Akun {authSession.user.email} belum terdaftar sebagai administrator. <button type="button" className="login-error-link" onClick={handleAdminLogout}>Keluar</button></p>}
        <form className="admin-login-form" onSubmit={handleAdminLogin}>
          <label htmlFor="admin-email">Email administrator</label>
          <input id="admin-email" type="email" autoComplete="username" value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} placeholder="admin@example.com" required />
          <label htmlFor="admin-password">Password</label>
          <div className="login-password-wrap"><input id="admin-password" type={showLoginPassword ? 'text' : 'password'} autoComplete="current-password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} placeholder="Masukkan password" required /><button type="button" onClick={() => setShowLoginPassword((visible) => !visible)} aria-label={showLoginPassword ? 'Sembunyikan password' : 'Tampilkan password'}>{showLoginPassword ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.2-1.3 2.5-2.5 3.6M6.2 6.2C4.1 7.4 2.8 9.3 2.5 12c.5 1.4 2 3.5 4.5 5a10 10 0 005 1.3c1.2 0 2.3-.2 3.3-.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.8"/></svg>}</button></div>
          {loginError && <p className="login-error" role="alert">{loginError}</p>}
          <button className="primary-action login-submit" type="submit" disabled={loginBusy || authPending}>{loginBusy ? 'Memverifikasi...' : 'Masuk sebagai admin'}</button>
        </form>
        <div className="login-divider" aria-hidden="true"><span>atau</span></div>
        <button type="button" className="google-login-btn" onClick={handleGoogleLogin} disabled={loginBusy || authPending}><GoogleIcon className="google-login-icon" /> Masuk dengan Google</button>
        <p className="login-footnote">Akses terbatas untuk administrator yang terdaftar.</p>
      </div>
    </section>}
    {page === 'cart' && <section className="flow-page"><div className="page-heading"><span className="heading-kicker">YOUR LITTLE HAUL</span><h1>My Cart <span><HeartIcon className="inline-heart" /></span></h1><p>Barang lucu pilihanmu, siap dibawa pulang.</p></div>{cartItems.length ? <div className="cart-layout"><section className="cart-list"><div className="cart-list-head"><b>Produk</b><span>{totalQty} item di keranjang</span></div>{cartItems.map(p=><article className="cart-item" key={p.id}><div className="cart-thumb"><img src={getImageSrc(p.image)} alt={p.name} onError={(event) => { event.currentTarget.style.display = 'none'; }} /></div><div className="cart-item-info"><h3>{p.name}</h3><small>{p.variant} subscription</small><strong>{rupiah(p.price)}</strong><button className="remove-item" onClick={()=>changeQty(p.cartKey,-p.qty)}>Hapus</button></div><div className="qty-control"><button onClick={()=>changeQty(p.cartKey,-1)} aria-label="Kurangi"><MinusIcon className="qty-icon" /></button><b>{p.qty}</b><button onClick={()=>changeQty(p.cartKey,1)} aria-label="Tambah"><PlusIcon className="qty-icon" /></button></div><b className="line-total">{rupiah(p.price*p.qty)}</b></article>)}</section><div className="cart-side"><Summary/><button className="primary-action no-shadow" onClick={goCheckout}>Lanjut ke checkout</button><p className="secure-note"><SparkleFour color="currentColor" outline="currentColor" className="inline-sparkle-icon" /> Checkout aman & nyaman</p></div></div>:<div className="empty-cart"><div className="empty-basket"><HeartIcon className="inline-heart" /></div><h2>Keranjangmu masih kosong</h2><p>Belum ada little things yang kamu pilih.</p><button className="primary-action" onClick={goHome}>Jelajahi produk</button></div>}</section>}
    {page === 'checkout' && <section className="flow-page">{checkoutMode !== 'choice' && <div className="page-heading"><span className="heading-kicker">ALMOST YOURS</span><h1>Payment <span><HeartIcon className="inline-heart" /></span></h1><p>Scan QRIS, upload bukti pembayaran, lalu kirim pesanan ke WhatsApp.</p></div>}
      {checkoutMode === 'choice' ? <div className="checkout-choice-wrap">
        <div className="checkout-choice-intro"><span className="choice-sparkle"><SparkleFour color="currentColor" outline="currentColor" className="inline-sparkle-icon" /></span><h2>Bagaimana kamu ingin melanjutkan?</h2><p>Kamu bisa bertanya dulu kepada admin mengenai ketersediaan produk atau langsung melanjutkan pembayaran.</p></div>
        <div className="checkout-choice-grid">
          <article className="checkout-choice-card ask-choice"><div className="choice-icon"><HeartIcon className="inline-heart" /></div><span className="choice-kicker">BUTUH INFO DULU?</span><h3>Tanyakan ke Admin</h3><p>Konfirmasi ketersediaan, detail paket, atau tanyakan hal lain sebelum memesan.</p><button type="button" className="choice-secondary-action" onClick={askAdminWhatsApp}>Chat Admin via WhatsApp</button></article>
          <article className="checkout-choice-card direct-choice"><div className="choice-icon"><SparkleFour color="currentColor" outline="currentColor" className="inline-sparkle-icon" /></div><span className="choice-kicker">SUDAH SIAP MEMESAN?</span><h3>Langsung Checkout</h3><p>Lanjutkan ke pembayaran QRIS, lalu kirim bukti pembayaran melalui WhatsApp.</p><button type="button" className="choice-primary-action" onClick={() => { setCheckoutMode('payment'); window.history.pushState({ page: 'checkout', checkoutMode: 'payment' }, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Lanjut ke Pembayaran</button></article>
        </div>
      </div> : pendingWhatsappOrder ? <div className="whatsapp-followup-wrap">
        <section className="form-card whatsapp-followup-card">
          <span className="whatsapp-followup-icon"><HeartIcon className="inline-heart" /></span>
          {pendingWhatsappOrder.confirmed ? <>
            <span className="whatsapp-followup-kicker">KONFIRMASI PESANAN</span>
            <h2>Pesan WhatsApp sudah kamu kirim?</h2>
            <p>Terima kasih! Admin akan memeriksa bukti pembayaran dan detail pesananmu. Simpan kode pembayaran ini jika diperlukan.</p>
            <div className="whatsapp-followup-code"><small>Kode pembayaran</small><b>{pendingWhatsappOrder.paymentCode}</b></div>
            <button type="button" className="primary-action" onClick={goHome}>Kembali ke toko</button>
          </> : <>
            <span className="whatsapp-followup-kicker">TINGGAL SATU LANGKAH LAGI</span>
            <h2>Apakah pesan WhatsApp sudah berhasil kamu kirim?</h2>
            <p>WhatsApp sudah dibuka dengan rincian pesananmu. Pastikan kamu menekan tombol <b>Kirim</b> di WhatsApp agar admin menerima konfirmasi pesanan.</p>
            <div className="whatsapp-followup-code"><small>Kode pembayaran</small><b>{pendingWhatsappOrder.paymentCode}</b></div>
            <div className="whatsapp-followup-actions">
              <button type="button" className="primary-action" onClick={() => setPendingWhatsappOrder((current) => current ? { ...current, confirmed: true } : current)}>Sudah terkirim</button>
              <button type="button" className="whatsapp-resend-action" onClick={() => window.open(pendingWhatsappOrder.url, '_blank', 'noopener,noreferrer')}>Kirim ulang</button>
            </div>
            <small className="whatsapp-followup-hint">Kirim ulang akan membuka pesan yang sama dengan kode pembayaran dan rincian pesanan yang sama. Bukti pembayaran tidak akan diupload ulang.</small>
          </>}
        </section>
      </div> : <form className="payment-page-layout" onSubmit={sendOrderWhatsApp}>
        <section className="payment-main">
          <div className="qris-card"><div className="qris-card-top"><span className="qris-brand"><HeartIcon className="inline-heart" /> locuzs.</span><span className="qris-badge">QRIS PAYMENT</span></div><div className="qris-instruction">Scan QR Code<br/>untuk membayar</div><div className="qris-placeholder">{qrisImage ? <img src={getImageSrc(qrisImage)} alt="QRIS Toko" style={{width:'100%',height:'100%',objectFit:'contain',borderRadius:'21px'}} onError={(event)=>{event.currentTarget.style.display='none';}} /> : <><div className="qris-fake-pattern" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><span>QRIS TOKO</span></>}</div><strong className="qris-amount">{rupiah(total)}</strong><p className="qris-caption">Gunakan aplikasi mobile banking atau e-wallet yang mendukung QRIS.</p><div className="qris-decor-heart"><HeartIcon className="inline-heart" /></div></div>
        </section>
        <aside className="payment-side"><div className="form-card checkout-review"><div className="form-title"><span>02</span><div><h2>Daftar pesanan</h2><p>{totalQty} item, {rupiah(total)}</p></div></div>{cartItems.map(p=><div className="review-item" key={p.id}><div className="review-thumb"><img src={getImageSrc(p.image)} alt={p.name} onError={(event) => { event.currentTarget.style.display = 'none'; }} /></div><div className="review-item-info"><b>{p.name}</b><small>{p.variant} · Qty {p.qty}</small></div><strong>{rupiah(p.price*p.qty)}</strong></div>)}<Summary compact/></div><div className="form-card proof-card"><div className="form-title"><span>03</span><div><h2>Upload bukti pembayaran</h2><p>Pastikan nominal dan status pembayaran terlihat.</p></div></div><label className="proof-upload" htmlFor="payment-proof">{proofFile ? <><img src={proofPreview} alt="Preview bukti pembayaran"/><span className="proof-ready">Bukti pembayaran dipilih</span><small>{proofFile.name}</small></>:<><span className="upload-symbol"><PlusIcon className="admin-inline-icon" /></span><b>Pilih foto / screenshot bukti bayar</b><small>PNG, JPG, JPEG</small></>}<input id="payment-proof" type="file" accept="image/png,image/jpeg,image/jpg" onChange={handleProofUpload} required={!proofFile} /></label>{proofFile && <button type="button" className="proof-remove" onClick={()=>{setProofFile(null);setProofPreview('')}}>Hapus file dan pilih ulang</button>}</div><button className="primary-action submit-order" type="submit" disabled={!proofFile || orderSubmitting}>{orderSubmitting ? 'Menyimpan bukti...' : 'Kirim pesanan via WhatsApp'}</button><p className="secure-note">{proofFile?'Bukti terlampir secara manual setelah WhatsApp terbuka.':'Upload bukti bayar terlebih dahulu untuk melanjutkan.'}</p></aside>
      </form>}
    </section>}
    {page==='admin' && adminAccess && authSession?.user && <section className="admin-page flow-page"><div className="admin-top"><div><span className="heading-kicker">LOCUSZ CONTROL CENTER</span><h1 className="admin-greeting">{adminGreeting}</h1><p>Kelola pricelist, kategori, testimoni, dan banner toko.</p></div></div><div className="admin-stats"><article className="admin-stat-card is-pink"><span className="admin-stat-icon"><ListIcon /></span><span className="admin-stat-label">Produk</span><strong>{products.length}</strong></article><article className="admin-stat-card is-cream"><span className="admin-stat-icon"><GridIcon /></span><span className="admin-stat-label">Kategori aktif</span><strong>{Object.values(categoryVisibility||{}).filter((value)=>value!==false).length}</strong></article><article className="admin-stat-card is-lilac"><span className="admin-stat-icon"><ColumnsIcon /></span><span className="admin-stat-label">Banner</span><strong>{slides.length}</strong></article><article className="admin-stat-card is-mint"><span className="admin-stat-icon"><HeartIcon /></span><span className="admin-stat-label">Testimoni</span><strong>{adminTestimonials.length}</strong></article></div>
{adminTab==='products' && <div className="admin-content"><div className="admin-list"><div className="admin-list-head"><h2>Produk subscription</h2><button className="admin-add" onClick={()=>setEditingProduct({id:Date.now(),name:'Produk baru',price:0,image:'',category:'lainnya',soldCount:0,stockStatus:'Tersedia',variants:[{label:'1 bulan',price:0}]})}><PlusIcon className="admin-inline-icon" /> Tambah produk</button></div>{products.map(p=><article className="admin-product-row" key={p.id}><div className="admin-product-media"><img src={getImageSrc(p.image)} alt="" onError={(event) => { event.currentTarget.style.display = 'none'; }} /></div><div><b>{p.name}</b><small>{p.variants?.length||1} paket · mulai {rupiah(p.variants?.[0]?.price||p.price)}</small></div><button onClick={()=>setEditingProduct({...p,variants:[...(p.variants||[{label:'1 bulan',price:p.price}])]})}>Edit</button><button className="admin-delete" onClick={()=>askConfirm({ title: 'Hapus produk?', message: `"${p.name}" beserta paketnya akan dihapus permanen dari katalog.`, confirmLabel: 'Hapus produk', action: ()=>deleteProduct(p.id) })}>Hapus</button></article>)}</div>{editingProduct && <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setEditingProduct(null)}}><section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-product-title"><button className="modal-close" onClick={()=>setEditingProduct(null)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon"/></button><div className="admin-editor"><div className="admin-list-head"><h2>Edit pricelist</h2><button onClick={()=>setEditingProduct(null)}><CloseIcon className="admin-inline-icon" /></button></div><label>Nama produk<input value={editingProduct.name} onChange={e=>setEditingProduct({...editingProduct,name:e.target.value})}/></label><div className="product-admin-fields"><label>Kategori produk<AdminDropdown value={normalizeCategoryId(editingProduct.category)} options={staticCategories.map(({id,label})=>({value:id,label}))} onChange={(value)=>setEditingProduct({...editingProduct,category:value})} placeholder="Pilih kategori" searchable /></label><label>Jumlah terjual<input type="number" min="0" value={editingProduct.soldCount??0} onChange={e=>setEditingProduct({...editingProduct,soldCount:Math.max(0,Number(e.target.value)||0)})}/></label><label>Status stok<AdminDropdown value={normalizeStockStatus(editingProduct.stockStatus)} options={['Tersedia','Terbatas','Habis'].map((value)=>({value,label:value}))} onChange={(value)=>setEditingProduct({...editingProduct,stockStatus:value})} placeholder="Pilih status stok" /></label></div><label>Google Drive / Image URL<input value={editingProduct.image||''} onChange={e=>setEditingProduct({...editingProduct,image:e.target.value})} placeholder="Paste link Google Drive di sini"/></label><p className="image-url-help">Upload gambar ke Google Drive, ubah akses menjadi <b>Anyone with the link</b>, lalu tempel link-nya di sini.</p>{editingProduct.image&&<div className="admin-image-preview"><span>Preview foto produk</span><img src={getImageSrc(editingProduct.image)} alt="Preview produk" onError={e=>{e.currentTarget.style.display='none'}}/></div>}<b>Paket / durasi</b><button className="admin-add" onClick={()=>setEditingProduct({...editingProduct,variants:[...editingProduct.variants,{label:'Paket baru',price:0}]})}><PlusIcon className="admin-inline-icon" /> Paket</button>{editingProduct.variants.map((v,i)=><div className="variant-edit-row" key={i}><input value={v.label} onChange={e=>setEditingProduct({...editingProduct,variants:editingProduct.variants.map((x,j)=>j===i?{...x,label:e.target.value}:x)})}/><input type="number" value={v.price} onChange={e=>setEditingProduct({...editingProduct,variants:editingProduct.variants.map((x,j)=>j===i?{...x,price:Number(e.target.value)}:x)})}/><button onClick={()=>setEditingProduct({...editingProduct,variants:editingProduct.variants.filter((_,j)=>j!==i)})}><CloseIcon className="admin-inline-icon" /></button></div>)}<button className="primary-action" onClick={saveProduct} disabled={productSaving}>{productSaving ? 'Menyimpan...' : 'Simpan produk'}</button></div></section></div>}</div>}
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
  <div className="testimonial-admin-intro">
    <div>
      <span className="heading-kicker">CUSTOMER STORIES</span>
      <h2>Kelola testimoni</h2>
      <p>Buat link testimoni lalu kirimkan ke customer. Customer mengisi form khusus tanpa melihat akun admin, dan testimoni yang masuk berstatus menunggu untuk kamu tinjau.</p>
    </div>
    <button type="button" className="admin-add" onClick={()=>setInviteModal({ expiresInDays: 14, created: null })}><PlusIcon className="admin-inline-icon" /> Buat link testimoni</button>
  </div>

  <div className="invite-panel">
    <div className="admin-list-head"><h2>Link testimoni</h2><span className="admin-help">{invites.filter((item)=>item?.status==='active').length} link aktif</span></div>
    {invitesLoading ? <p className="admin-testimonial-empty">Memuat link testimoni...</p> : invites.length ? <div className="invite-list">
      {invites.map((invite)=><article className="invite-row" key={invite.id}>
        <div className="invite-row-main">
          <b>{invite.label || 'Customer'}<span className={`invite-status is-${invite.status}`}>{invite.status==='active'?'Aktif':invite.status==='used'?'Sudah diisi':'Kedaluwarsa'}</span></b>
          <span className="invite-url">{buildInviteUrl(invite.token)}</span>
          <small>Dibuat {formatAdminDate(invite.createdAt)} · Berlaku sampai {formatAdminDate(invite.expiresAt)}</small>
        </div>
        <div className="invite-actions">
          <button type="button" onClick={()=>copyInviteLink(invite)}>{copiedToken===invite.token ? 'Tersalin!' : 'Salin link'}</button>
          {invite.status==='active' && <button type="button" onClick={()=>shareInviteWhatsApp(invite)}>Kirim WhatsApp</button>}
          <button type="button" className="admin-delete" onClick={()=>askConfirm({ title: 'Cabut link testimoni?', message: 'Link ini tidak bisa dipakai customer lagi. Testimoni yang sudah masuk tetap tersimpan.', confirmLabel: 'Cabut link', action: ()=>revokeInvite(invite) })}>Cabut</button>
        </div>
      </article>)}
    </div> : <p className="admin-testimonial-empty">Belum ada link testimoni. Klik "Buat link testimoni" untuk membuat link yang bisa dikirim ke customer.</p>}
  </div>

  <div className="admin-list-head"><h2>Testimoni masuk</h2><span className="admin-help">{adminTestimonials.length} testimoni</span></div>
  {testimonialAdminLoading ? <p className="admin-testimonial-empty">Memuat daftar testimoni...</p> : adminTestimonials.length ? <div className="testimonial-admin-list">
    {adminTestimonials.map(item=><article className="testimonial-admin-card" key={item.id}>
      {item.photoUrl ? <img className="testimonial-admin-thumb" src={item.photoUrl} alt="" loading="lazy"/> : <div className="testimonial-admin-thumb testimonial-admin-thumb-empty"><HeartIcon className="inline-heart" /></div>}
      <div className="testimonial-admin-card-copy">
        <div className="testimonial-admin-name-row"><b>{item.name}</b><span className={`testimonial-status status-${item.status}`}>{item.status==='approved'?'Dipublikasikan':item.status==='rejected'?'Ditolak':'Menunggu'}</span></div>
        <div className="admin-testimonial-stars" aria-label={`Rating ${item.rating} dari 5`}>
          {Array.from({ length: 5 }, (_, index) => {
            const isFilled = index < (Number(item.rating) || 5);
            return <StarFive key={index} color={isFilled ? '#e5a04d' : '#f0e6ee'} outline={isFilled ? '#d28c36' : '#d8c8d5'} />;
          })}
        </div>
        <p>{item.message}</p>
      </div>
      <div className="testimonial-admin-actions">
        {item.status!=='approved' && <button type="button" className="testimonial-approve" onClick={()=>changeTestimonialStatus(item,'approved')}>Setujui</button>}
        {item.status==='approved' && <button type="button" className="testimonial-hide" onClick={()=>changeTestimonialStatus(item,'pending')}>Sembunyikan</button>}
        <button type="button" onClick={()=>setEditingTestimonial({ ...item, photoData: '', photoPreview: item.photoUrl || '', photoChanged: false })}>Edit</button>
        <button type="button" className="admin-delete" onClick={()=>askConfirm({ title: 'Hapus testimoni?', message: `Testimoni dari "${item.name}" akan dihapus permanen.`, confirmLabel: 'Hapus testimoni', action: ()=>deleteTestimonial(item.id) })}>Hapus</button>
      </div>
    </article>)}
  </div> : <p className="admin-testimonial-empty">Belum ada testimoni. Testimoni yang dikirim customer lewat link akan muncul di sini.</p>}

  {editingTestimonial && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setEditingTestimonial(null); }}>
    <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-testimonial-title">
      <button className="modal-close" onClick={()=>setEditingTestimonial(null)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button>
      <div className="admin-editor testimonial-admin-editor">
        <div className="admin-list-head"><h2 id="admin-testimonial-title">Edit testimoni</h2><button type="button" onClick={()=>setEditingTestimonial(null)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button></div>
        <label>Nama tampilan pelanggan<input maxLength={80} value={editingTestimonial.name} onChange={(event)=>setEditingTestimonial({...editingTestimonial,name:event.target.value})} placeholder="Contoh: N***a" /></label>
        <label>Rating<AdminDropdown value={editingTestimonial.rating} options={[5,4,3,2,1].map((value)=>({value,label:`${value} dari 5 bintang`}))} onChange={(value)=>setEditingTestimonial({...editingTestimonial,rating:Number(value)})} placeholder="Pilih rating" /></label>
        <label>Isi testimoni<textarea rows={4} maxLength={300} value={editingTestimonial.message} onChange={(event)=>setEditingTestimonial({...editingTestimonial,message:event.target.value})} placeholder="Tulis ulasan pelanggan..." /></label>
        <small className="admin-help">{String(editingTestimonial.message || '').length}/300 karakter</small>
        <label>Status publikasi<AdminDropdown value={editingTestimonial.status || 'approved'} options={[{value:'pending',label:'Menunggu'},{value:'approved',label:'Dipublikasikan'},{value:'rejected',label:'Ditolak'}]} onChange={(value)=>setEditingTestimonial({...editingTestimonial,status:value})} placeholder="Pilih status" /></label>
        <div className="testimonial-upload">
          <span className="testimonial-upload-label">Foto testimoni <small>Opsional</small></span>
          {editingTestimonial.photoPreview && <img className="testimonial-admin-preview" src={editingTestimonial.photoPreview} alt="Preview foto testimoni" />}
          <label className="testimonial-upload-control" htmlFor="admin-testimonial-photo">
            <span className="testimonial-upload-plus"><PlusIcon className="admin-inline-icon" /></span>
            <span><b>{editingTestimonial.photoPreview?'Ganti foto':'Tambahkan foto'}</b><small>JPG, PNG, WEBP · Maks. 5 MB</small></span>
            <input id="admin-testimonial-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAdminTestimonialPhoto} />
          </label>
          {editingTestimonial.photoPreview && <button className="testimonial-photo-remove" type="button" onClick={()=>setEditingTestimonial({...editingTestimonial,photoData:'',photoPreview:'',photoChanged:true})}>Hapus foto</button>}
        </div>
        <button type="button" className="primary-action" onClick={saveTestimonial} disabled={testimonialSaving}>{testimonialSaving ? 'Menyimpan...' : 'Simpan testimoni'}</button>
        <button type="button" className="admin-cancel" onClick={()=>setEditingTestimonial(null)}>Batal</button>
      </div>
    </section>
  </div>}
</div>}
{adminTab==='slides' && <div className="admin-content">
  <div className="admin-list">
    <div className="admin-list-head"><h2>Banner carousel</h2><button type="button" className="admin-add" onClick={openNewSlide}><PlusIcon className="admin-inline-icon" /> Tambah banner</button></div>
    {slides.length ? <div className="admin-slide-grid">
      {slides.map((sl,i)=><article className="admin-slide-card" key={sl.id}>
        <div className="admin-slide-art">
          {sl.image ? <img src={getImageSrc(sl.image)} alt={`Banner ${i+1}`} onError={(event)=>{event.currentTarget.style.display='none';}} /> : <span className="admin-slide-art-empty">Belum ada gambar</span>}
        </div>
        <div className="admin-slide-copy">
          <span className="admin-slide-order">Slide {i+1}</span>
        </div>
        <div className="admin-slide-actions">
          <button type="button" onClick={()=>openSlideEditor(sl)}>Edit</button>
          <button type="button" className="admin-delete" onClick={()=>askConfirm({ title: 'Hapus banner?', message: `Slide ${i+1} akan dihapus permanen dari carousel.`, confirmLabel: 'Hapus banner', action: ()=>deleteSlide(sl) })}>Hapus</button>
        </div>
      </article>)}
    </div> : <p className="admin-testimonial-empty">Belum ada banner. Tambahkan banner supaya carousel di halaman utama terisi.</p>}
  </div>

  {editingSlide && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setEditingSlide(null); }}>
    <section className="option-modal admin-modal admin-modal--banner" role="dialog" aria-modal="true" aria-labelledby="admin-slide-title">
      <button className="modal-close" onClick={()=>setEditingSlide(null)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button>
      <div className="admin-editor">
        <div className="admin-modal-body">
          <div className="admin-list-head"><h2 id="admin-slide-title">{editingSlide.id==null ? 'Tambah banner' : 'Edit banner'}</h2></div>
          <label>Warna latar
            <div style={{position:'relative'}}>
              <button type="button" onClick={()=>setBannerToneDropdownOpen((open)=>!open)} style={{width:'100%',padding:'10px 12px',border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',color:'var(--text)',fontSize:12,fontWeight:600,textAlign:'left',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <span>{({lavender:'Lavender',pink:'Pink',cream:'Cream'})[editingSlide.tone || 'lavender']}</span>
                <span style={{fontSize:10,color:'var(--muted)'}}>{bannerToneDropdownOpen ? '▲' : '▼'}</span>
              </button>
              {bannerToneDropdownOpen && <div style={{position:'absolute',zIndex:20,top:'calc(100% + 4px)',left:0,right:0,border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',padding:8,boxShadow:'0 8px 24px rgba(0,0,0,.15)',display:'flex',flexDirection:'column',gap:6}}>
                {['lavender','pink','cream'].map((tone)=> <button type="button" key={tone} onClick={()=>{setEditingSlide((prev)=>({...prev,tone}));setBannerToneDropdownOpen(false);}} style={{textAlign:'left',padding:'8px 10px',border:'none',borderRadius:8,background:(editingSlide.tone || 'lavender')===tone?'var(--accent)':'transparent',color:(editingSlide.tone || 'lavender')===tone?'#fff':'var(--text)',fontSize:12,fontWeight:600,cursor:'pointer'}}>{tone.charAt(0).toUpperCase()+tone.slice(1)}</button>)}
              </div>}
            </div>
          </label>
          <label>Google Drive / Image URL<input value={editingSlide.image || ''} onChange={(event)=>setEditingSlide({...editingSlide,image:event.target.value})} placeholder="Paste link Google Drive di sini" /></label>
          <p className="image-url-help">Upload banner ke Google Drive, aktifkan <b>Anyone with the link</b>, lalu paste link di sini.</p>
          {editingSlide.image && <div className="admin-image-preview banner-preview"><span>Preview banner</span><img src={getImageSrc(editingSlide.image)} alt="Preview banner" onError={(event)=>{event.currentTarget.style.display='none';}} /></div>}
        </div>
        <div className="admin-modal-footer">
          <button type="button" className="primary-action" onClick={saveSlide} disabled={slideSaving}>{slideSaving ? 'Menyimpan...' : editingSlide.id==null ? 'Tambahkan banner' : 'Simpan banner'}</button>
          <button type="button" className="admin-cancel" onClick={()=>setEditingSlide(null)}>Batal</button>
        </div>
      </div>
    </section>
  </div>}
</div>}
{adminTab==='account' && <div className="admin-content admin-detail-content personalization-wide-list">

  <article className="admin-detail-card personalization-accordion-card">
  <button type="button" className="admin-detail-head personalization-accordion-trigger" aria-expanded={expandedPersonalizationSection === 'account'} onClick={()=>setExpandedPersonalizationSection(expandedPersonalizationSection === 'account' ? '' : 'account')}>
    <span className="admin-account-avatar">{(accountName || accountEmail || 'A').trim().charAt(0).toUpperCase()}</span>
    <div className="admin-detail-heading"><h2>Account</h2></div>
    <span className={"personalization-accordion-chevron " + (expandedPersonalizationSection === 'account' ? "is-open" : "")}><ChevronIcon /></span>
  </button>
  {expandedPersonalizationSection === 'account' && <div className="personalization-accordion-body">
  <button type="button" className="admin-add personalization-edit-action" onClick={()=>setAccountEditing(true)}>Edit akun</button>
  <div className="admin-detail-grid">
    <div><span>Nama tampilan</span><b>{accountName || '-'}</b></div><div><span>Email login</span><b>{accountEmail || '-'}</b></div><div><span>Peran</span><b>Administrator</b><small>Akses penuh ke panel admin</small></div><div><span>Keamanan</span><b>Password aktif</b><small>Ganti lewat tombol Edit akun</small></div>
  </div>
  <p className="admin-detail-note">Detail akun hanya ditampilkan sebagai ringkasan. Klik Edit akun bila ingin mengganti nama, email, atau password.</p></div>}
</article>

  <article className="admin-detail-card personalization-accordion-card">
  <button type="button" className="admin-detail-head personalization-accordion-trigger" aria-expanded={expandedPersonalizationSection === 'payment'} onClick={()=>setExpandedPersonalizationSection(expandedPersonalizationSection === 'payment' ? '' : 'payment')}>
    <span className="admin-detail-icon"><WalletIcon /></span>
    <div className="admin-detail-heading"><h2>Pembayaran & Pesanan</h2></div>
    <span className={"personalization-accordion-chevron " + (expandedPersonalizationSection === 'payment' ? "is-open" : "")}><ChevronIcon /></span>
  </button>
  {expandedPersonalizationSection === 'payment' && <div className="personalization-accordion-body">
  <button type="button" className="admin-add personalization-edit-action" onClick={()=>{ setPaymentDraft({ orderWhatsApp, qrisImage, orderGreeting }); setPaymentEditing(true); }}>Edit pembayaran</button>
  <div className="admin-detail-grid">
    <div><span>Nomor WhatsApp penerima pesanan</span><b>{orderWhatsApp || '-'}</b><a href={whatsappUrl(orderWhatsApp)} target="_blank" rel="noopener noreferrer">Buka WhatsApp <ExternalLinkIcon className="inline-action-icon" /></a></div>
    <div><span>Gambar QRIS</span><b>{qrisImage ? 'Sudah diatur' : 'Belum diatur'}</b><small>{qrisImage || 'Menggunakan placeholder'}</small></div>
    <div><span>Ucapan pengiriman pesanan</span><b>{orderGreeting || '-'}</b><small>Digunakan sebagai pembuka pesan WhatsApp</small></div>
  </div>
  {qrisImage ? <div className="admin-image-preview" style={{marginTop:'12px'}}><span>Preview QRIS</span><img src={getImageSrc(qrisImage)} alt="Preview QRIS" onError={(event)=>{event.currentTarget.style.display='none';}} /></div> : null}</div>}
</article>

  {paymentEditing && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setPaymentEditing(false); }}>
    <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-payment-title">
      <button className="modal-close" onClick={()=>setPaymentEditing(false)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button>
      <div className="admin-editor">
        <div className="admin-list-head"><h2 id="admin-payment-title">Edit pembayaran & pesanan</h2><button type="button" onClick={()=>setPaymentEditing(false)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button></div>
        <label>Nomor WhatsApp penerima pesanan (tanpa +, contoh 628xxx)<input value={paymentDraft.orderWhatsApp} onChange={(event)=>setPaymentDraft({...paymentDraft,orderWhatsApp:event.target.value})} placeholder="6281234567890" /></label>
        <label>Link gambar QRIS (Google Drive / Image URL)<input value={paymentDraft.qrisImage} onChange={(event)=>setPaymentDraft({...paymentDraft,qrisImage:event.target.value})} placeholder="Paste link gambar QRIS" /></label>
        <p className="image-url-help">Upload gambar QRIS ke Google Drive, aktifkan <b>Anyone with the link</b>, lalu paste link di sini.</p>
        {paymentDraft.qrisImage && <div className="admin-image-preview"><span>Preview QRIS</span><img src={getImageSrc(paymentDraft.qrisImage)} alt="Preview QRIS" onError={(event)=>{event.currentTarget.style.display='none';}} /></div>}
        <label>Ucapan pembuka pesan WhatsApp<textarea value={paymentDraft.orderGreeting} onChange={(event)=>setPaymentDraft({...paymentDraft,orderGreeting:event.target.value})} rows={3} placeholder="Halo Locuzs! Saya ingin konfirmasi pesanan:" /></label>
        <button type="button" className="primary-action" onClick={()=>savePaymentSettings(paymentDraft)} disabled={settingsSaving}>{settingsSaving ? 'Menyimpan...' : 'Simpan pembayaran'}</button>
        <button type="button" className="admin-cancel" onClick={()=>setPaymentEditing(false)}>Batal</button>
      </div>
    </section>
  </div>}




  <article className="admin-detail-card personalization-accordion-card">
  <button type="button" className="admin-detail-head personalization-accordion-trigger" aria-expanded={expandedPersonalizationSection === 'greeting'} onClick={()=>setExpandedPersonalizationSection(expandedPersonalizationSection === 'greeting' ? '' : 'greeting')}>
    <span className="admin-detail-icon"><GearIcon /></span>
    <div className="admin-detail-heading"><h2>Personalisasi Toko</h2></div>
    <span className={"personalization-accordion-chevron " + (expandedPersonalizationSection === 'greeting' ? "is-open" : "")}><ChevronIcon /></span>
  </button>
  {expandedPersonalizationSection === 'greeting' && <div className="personalization-accordion-body">
  <button type="button" className="admin-add personalization-edit-action" onClick={()=>{ setPersonalizationDraft({ homeGreetingMode, homeGreeting, homeGreetingDescription }); setPersonalizationEditing(true); }}>Edit greeting</button>
  <div className="admin-detail-grid"><div><span>Mode sapaan</span><b>{homeGreetingMode === 'auto' ? 'Otomatis berdasarkan waktu' : 'Manual'}</b></div><div><span>Judul greeting</span><b>{homeGreetingMode === 'auto' ? 'Selamat pagi/siang/sore/malam, selamat datang di Locuzs 👋' : homeGreeting}</b></div><div><span>Deskripsi</span><b>{homeGreetingDescription || '-'}</b></div></div></div>}
</article>
  {personalizationEditing && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setPersonalizationEditing(false); }}>
    <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-personalization-title">
      <button className="modal-close" onClick={()=>setPersonalizationEditing(false)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button>
      <div className="admin-editor">
        <div className="admin-list-head"><h2 id="admin-personalization-title">Personalisasi greeting</h2><button type="button" onClick={()=>setPersonalizationEditing(false)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button></div>
        <label>Mode sapaan
          <div style={{position:'relative'}}>
            <button type="button" aria-expanded={greetingModeDropdownOpen} onClick={()=>setGreetingModeDropdownOpen((open)=>!open)} style={{width:'100%',padding:'10px 12px',border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',color:'var(--text)',fontSize:12,fontWeight:600,textAlign:'left',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
              <span>{personalizationDraft.homeGreetingMode === 'auto' ? 'Otomatis berdasarkan waktu' : 'Tulis manual'}</span>
              <span style={{fontSize:10,color:'var(--muted)'}}>{greetingModeDropdownOpen ? '▲' : '▼'}</span>
            </button>
            {greetingModeDropdownOpen && <div style={{marginTop:4,border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',padding:8,boxShadow:'0 8px 24px rgba(0,0,0,.15)',display:'flex',flexDirection:'column',gap:6}}>
              <button type="button" onClick={()=>{setPersonalizationDraft((prev)=>({...prev,homeGreetingMode:'auto'}));setGreetingModeDropdownOpen(false);}} style={{textAlign:'left',padding:'8px 10px',border:'none',borderRadius:8,background:personalizationDraft.homeGreetingMode==='auto'?'var(--accent)':'transparent',color:personalizationDraft.homeGreetingMode==='auto'?'#fff':'var(--text)',fontSize:12,fontWeight:600,cursor:'pointer'}}>Otomatis berdasarkan waktu</button>
              <button type="button" onClick={()=>{setPersonalizationDraft((prev)=>({...prev,homeGreetingMode:'manual'}));setGreetingModeDropdownOpen(false);}} style={{textAlign:'left',padding:'8px 10px',border:'none',borderRadius:8,background:personalizationDraft.homeGreetingMode==='manual'?'var(--accent)':'transparent',color:personalizationDraft.homeGreetingMode==='manual'?'#fff':'var(--text)',fontSize:12,fontWeight:600,cursor:'pointer'}}>Tulis manual</button>
            </div>}
          </div>
        </label>
        {personalizationDraft.homeGreetingMode === 'manual' && <label>Judul greeting<textarea value={personalizationDraft.homeGreeting} onChange={(event)=>setPersonalizationDraft({...personalizationDraft,homeGreeting:event.target.value})} rows={2} placeholder="Contoh: Hai, selamat datang di Locuzs! 👋" /></label>}
        <label>Deskripsi greeting<textarea value={personalizationDraft.homeGreetingDescription} onChange={(event)=>setPersonalizationDraft({...personalizationDraft,homeGreetingDescription:event.target.value})} rows={3} placeholder="Tulis deskripsi singkat toko..." /></label>
        <p className="admin-help">Mode otomatis menampilkan Selamat pagi, siang, sore, atau malam mengikuti waktu WIB pengunjung.</p>
        <button type="button" className="primary-action" onClick={savePersonalization} disabled={settingsSaving}>{settingsSaving ? 'Menyimpan...' : 'Simpan personalisasi'}</button>
        <button type="button" className="admin-cancel" onClick={()=>setPersonalizationEditing(false)}>Batal</button>
      </div>
    </section>
  </div>}

  <article className="admin-detail-card personalization-accordion-card">
  <button type="button" className="admin-detail-head personalization-accordion-trigger" aria-expanded={expandedPersonalizationSection === 'contact'} onClick={()=>setExpandedPersonalizationSection(expandedPersonalizationSection === 'contact' ? '' : 'contact')}>
    <span className="admin-detail-icon"><WhatsAppIcon /></span>
    <div className="admin-detail-heading"><h2>Kontak Footer</h2></div>
    <span className={"personalization-accordion-chevron " + (expandedPersonalizationSection === 'contact' ? "is-open" : "")}><ChevronIcon /></span>
  </button>
  {expandedPersonalizationSection === 'contact' && <div className="personalization-accordion-body">
  <button type="button" className="admin-add personalization-edit-action" onClick={()=>{ setContactDraft({ adminWhatsApp, whatsappHandle, xUrl }); setContactsEditing(true); }}>Edit kontak footer</button>
  <div className="admin-detail-grid">
    <div><span>Nomor WhatsApp footer</span><b>{adminWhatsApp || '-'}</b><a href={whatsappUrl(adminWhatsApp)} target="_blank" rel="noopener noreferrer">Buka WhatsApp <ExternalLinkIcon className="inline-action-icon" /></a></div>
    <div><span>Tampilan nomor di footer</span><b>{whatsappHandle || '-'}</b><small>Dilihat pengunjung di footer</small></div>
    <div><span>Link X (Twitter)</span><b>{xUrl || '-'}</b><a href={xUrl} target="_blank" rel="noopener noreferrer">Buka profil <ExternalLinkIcon className="inline-action-icon" /></a></div>
  </div></div>}
</article>

  {contactsEditing && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setContactsEditing(false); }}>
    <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-contact-title">
      <button className="modal-close" onClick={()=>setContactsEditing(false)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button>
      <div className="admin-editor">
        <div className="admin-list-head"><h2 id="admin-contact-title">Edit kontak footer</h2><button type="button" onClick={()=>setContactsEditing(false)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button></div>
        <label>Nomor WhatsApp footer (tanpa +, contoh 628xxx)<input value={contactDraft.adminWhatsApp} onChange={(event)=>setContactDraft({...contactDraft,adminWhatsApp:event.target.value})} placeholder="6281234567890" /></label>
        <label>Tampilan nomor WhatsApp di footer<input value={contactDraft.whatsappHandle} onChange={(event)=>setContactDraft({...contactDraft,whatsappHandle:event.target.value})} placeholder="+62 812-3456-7890" /></label>
        <label>Link X (Twitter)<input value={contactDraft.xUrl} onChange={(event)=>setContactDraft({...contactDraft,xUrl:event.target.value})} placeholder="https://x.com/locuzs" /></label>
        <button type="button" className="primary-action" onClick={()=>saveSettings(contactDraft)} disabled={settingsSaving}>{settingsSaving ? 'Menyimpan...' : 'Simpan kontak footer'}</button>
        <button type="button" className="admin-cancel" onClick={()=>setContactsEditing(false)}>Batal</button>
      </div>
    </section>
  </div>}

  {accountEditing && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setAccountEditing(false); }}>
    <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-account-title">
      <button className="modal-close" onClick={()=>setAccountEditing(false)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button>
      <div className="admin-editor">
        <div className="admin-list-head"><h2 id="admin-account-title">Edit akun admin</h2><button type="button" onClick={()=>setAccountEditing(false)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon" /></button></div>
        <label>Nama<input value={accountName} onChange={(event)=>setAccountName(event.target.value)} autoComplete="name" /></label>
        <label>Email<input type="email" value={accountEmail} onChange={(event)=>setAccountEmail(event.target.value)} autoComplete="email" /></label>
        <p className="admin-help">Kosongkan bagian password bila tidak ingin menggantinya.</p>
        <label>Password saat ini<input type="password" value={currentPassword} onChange={(event)=>setCurrentPassword(event.target.value)} autoComplete="current-password" /></label>
        <label>Password baru<input type="password" value={newPassword} onChange={(event)=>setNewPassword(event.target.value)} placeholder="Minimal 8 karakter" autoComplete="new-password" /></label>
        <button type="button" className="primary-action" onClick={saveAccount} disabled={accountSaving}>{accountSaving ? 'Menyimpan...' : 'Simpan akun'}</button>
        <button type="button" className="admin-cancel" onClick={()=>setAccountEditing(false)}>Batal</button>
      </div>
    </section>
  </div>}
</div>}
{adminTab==='suppliers' && <div className="admin-content admin-detail-content">
  <div className="admin-list">
    <div className="admin-list-head"><h2>Supplier</h2><button className="admin-add" onClick={()=>openSupplierModal()}><PlusIcon className="admin-inline-icon" /> Tambah supplier</button></div>
    {suppliers.length ? <div className="supplier-list">{suppliers.map((supplier) => (
      <article className="supplier-compact-card" key={supplier.id}>
        <div className="supplier-compact-main">
          <b>{supplier.name}</b>
          <small>{(supplier.productIds || []).length} produk terkait</small>
        </div>
        <div className="supplier-compact-actions">
          <button type="button" className="admin-add" onClick={()=>setViewingSupplier(supplier)}>Detail</button>
        </div>
      </article>
    ))}</div> : <p className="admin-detail-note">Belum ada supplier. Tambahkan supplier pertama.</p>}
  </div>
</div>}
{adminTab==='rekap' && <div className="admin-content admin-detail-content">
  <div className="admin-list">
    <div className="admin-list-head"><h2>Rekap pesanan</h2><div className="rekap-actions"><button type="button" className="admin-add" onClick={exportRekapXlsx} aria-label="Export CSV"><DownloadIcon className="admin-inline-icon" /></button><button type="button" className="primary-action" onClick={()=>openRekapModal()}><PlusIcon className="admin-inline-icon" /> Tambah</button></div></div>
    {rekapOrders.length ? (
      <div className="rekap-list">{rekapOrders.map((order) => (
        <article className="rekap-compact-card" key={order.id}>
          <div className="rekap-compact-main">
            <b>{productName(order.productId)}</b>
            <small>{supplierName(order.supplierId)} · {new Date(order.createdAt).toLocaleDateString('id-ID')}</small>
          </div>
          <div className="rekap-compact-actions">
            <button type="button" className="admin-add" onClick={()=>setViewingRekap(order)}>Detail</button>
          </div>
        </article>
      ))}</div>
    ) : <p className="admin-detail-note">Belum ada rekap pesanan.</p>}
  </div>
</div>}
{adminTab==='paymentProofs' && <div className="admin-content admin-detail-content">
  <div className="admin-list">
    <div className="admin-list-head"><h2>Cek bukti pembayaran</h2></div>
    {paymentProofs.length ? (
      <div className="rekap-list">{paymentProofs.map((proof) => (
        <article className="rekap-compact-card" key={proof.id}>
          <div className="rekap-compact-main">
            <b>{proof.paymentCode}</b>
            <small>{new Date(proof.createdAt).toLocaleDateString('id-ID')}</small>
          </div>
          <div className="rekap-compact-actions">
            <button type="button" className="admin-add" onClick={()=>setViewingPaymentProof(proof)}>Detail</button>
          </div>
        </article>
      ))}</div>
    ) : <p className="admin-detail-note">Belum ada bukti pembayaran.</p>}
  </div>
</div>}
</section>}

{viewingSupplier && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setViewingSupplier(null); }}>
  <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-supplier-detail-title">
    <button className="modal-close" onClick={()=>setViewingSupplier(null)} aria-label="Tutup detail"><CloseIcon className="admin-inline-icon"/></button>
    <div className="admin-editor">
      <div className="admin-list-head"><h2 id="admin-supplier-detail-title">Detail supplier</h2><button onClick={()=>setViewingSupplier(null)}><CloseIcon className="admin-inline-icon" /></button></div>
      <div className="admin-detail-grid" style={{gridTemplateColumns:'1fr'}}>
        <div><span>Nama</span><b>{viewingSupplier.name}</b></div>
        <div><span>Produk terkait{(viewingSupplier.productIds || []).length ? ` (${viewingSupplier.productIds.length})` : ''}</span><div className="supplier-chip-list">{(viewingSupplier.productIds || []).length ? (viewingSupplier.productIds || []).map((id) => <span key={id} className="supplier-chip">{productName(id)}</span>) : <b>-</b>}</div></div>
        <div><span>Deskripsi</span><b>{viewingSupplier.description || '-'}</b></div>
      </div>
      <div className="supplier-detail-actions">
        <button type="button" className="admin-add" onClick={()=>{ openSupplierModal(viewingSupplier); setViewingSupplier(null); }}>Edit</button>
        <button type="button" className="admin-delete" onClick={()=>{ deleteSupplier(viewingSupplier.id); setViewingSupplier(null); }}>Hapus</button>
      </div>
    </div>
  </section>
</div>}

{editingSupplier && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setEditingSupplier(null); }}>
  <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-supplier-title">
    <button className="modal-close" onClick={()=>setEditingSupplier(null)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon"/></button>
    <div className="admin-editor">
      <div className="admin-list-head"><h2 id="admin-supplier-title">{editingSupplier.id && suppliers.some(s=>s.id===editingSupplier.id) ? 'Edit supplier' : 'Tambah supplier'}</h2><button onClick={()=>setEditingSupplier(null)}><CloseIcon className="admin-inline-icon" /></button></div>
      <label>Nama supplier<input value={supplierDraft.name} onChange={(e)=>setSupplierDraft({...supplierDraft,name:e.target.value})} /></label>
      <label>Produk terkait
        <div style={{position:'relative'}}>
          <button type="button" onClick={()=>setSupplierProductDropdownOpen((o)=>!o)} style={{width:'100%',padding:'10px 12px',border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',color:'var(--text)',fontSize:12,fontWeight:600,textAlign:'left',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span>{supplierDraft.productIds[0] ? products.find((p)=>String(p.id)===String(supplierDraft.productIds[0]))?.name || 'Pilih produk terkait' : 'Pilih produk terkait'}</span>
            <span style={{fontSize:10,color:'var(--muted)'}}>{supplierProductDropdownOpen ? '▲' : '▼'}</span>
          </button>
          {supplierProductDropdownOpen && (
            <div style={{marginTop:4,border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',padding:8,boxShadow:'0 8px 24px rgba(0,0,0,.15)',display:'flex',flexDirection:'column',gap:6,maxHeight:200,overflow:'auto'}}>
              <input type="search" placeholder="Cari produk..." value={supplierProductQuery} onChange={(e)=>setSupplierProductQuery(e.target.value)} style={{padding:'8px 10px',border:'1px solid var(--border)',borderRadius:8,background:'var(--surface)',color:'var(--text)',fontSize:12}} />
              {products.filter((p)=>p.name.toLowerCase().includes(supplierProductQuery.toLowerCase())).map((p)=>(
                <button type="button" key={p.id} onClick={()=>{ setSupplierDraft((prev)=>({...prev, productIds:[p.id]})); setSupplierProductDropdownOpen(false); }} style={{textAlign:'left',padding:'8px 10px',border:'none',borderRadius:8,background: String(supplierDraft.productIds[0])===String(p.id) ? 'var(--accent)' : 'transparent',color: String(supplierDraft.productIds[0])===String(p.id) ? '#fff' : 'var(--text)',fontSize:12,fontWeight:600,cursor:'pointer'}}>
                  {p.name}
                </button>
              ))}
              {!products.filter((p)=>p.name.toLowerCase().includes(supplierProductQuery.toLowerCase())).length && <span style={{fontSize:11,color:'var(--muted)',padding:'4px 2px'}}>Produk tidak ditemukan.</span>}
              {supplierDraft.productIds.length > 0 && <button type="button" onClick={()=>{ setSupplierDraft((prev)=>({...prev, productIds:[]})); setSupplierProductDropdownOpen(false); }} style={{marginTop:4,padding:'8px 10px',border:'none',borderRadius:8,background:'#f8e7fa',color:'#c77ab7',fontSize:12,fontWeight:700,cursor:'pointer'}}>Hapus pilihan</button>}
            </div>
          )}
        </div>
      </label>
      <label>Deskripsi<textarea value={supplierDraft.description} onChange={(e)=>setSupplierDraft({...supplierDraft,description:e.target.value})} rows={3} /></label>
      <button className="primary-action" onClick={saveSupplier}>Simpan supplier</button>
    </div>
  </section>
</div>}

{editingRekap && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setEditingRekap(null); }}>
  <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-rekap-title">
    <button className="modal-close" onClick={()=>setEditingRekap(null)} aria-label="Tutup editor"><CloseIcon className="admin-inline-icon"/></button>
    <div className="admin-editor">
      <div className="admin-list-head"><h2 id="admin-rekap-title">{rekapOrders.some(o=>o.id===editingRekap.id) ? 'Edit rekap' : 'Tambah rekap'}</h2><button onClick={()=>setEditingRekap(null)}><CloseIcon className="admin-inline-icon" /></button></div>
      <label>Produk
        <div style={{position:'relative'}}>
          <button type="button" onClick={()=>setRekapProductDropdownOpen((o)=>!o)} style={{width:'100%',padding:'10px 12px',border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',color:'var(--text)',fontSize:12,fontWeight:600,textAlign:'left',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span>{rekapDraft.productId ? products.find((p)=>String(p.id)===String(rekapDraft.productId))?.name || 'Pilih produk' : 'Pilih produk'}</span>
            <span style={{fontSize:10,color:'var(--muted)'}}>{rekapProductDropdownOpen ? '▲' : '▼'}</span>
          </button>
          {rekapProductDropdownOpen && (
            <div style={{marginTop:4,border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',padding:8,boxShadow:'0 8px 24px rgba(0,0,0,.15)',display:'flex',flexDirection:'column',gap:6,maxHeight:200,overflow:'auto'}}>
              <input type="search" placeholder="Cari produk..." value={rekapProductQuery} onChange={(e)=>setRekapProductQuery(e.target.value)} style={{padding:'8px 10px',border:'1px solid var(--border)',borderRadius:8,background:'var(--surface)',color:'var(--text)',fontSize:12}} />
              {products.filter((p)=>p.name.toLowerCase().includes(rekapProductQuery.toLowerCase())).map((p)=>(
                <button type="button" key={p.id} onClick={()=>{ handleRekapProductChange(String(p.id)); setRekapProductDropdownOpen(false); }} style={{textAlign:'left',padding:'8px 10px',border:'none',borderRadius:8,background: String(rekapDraft.productId)===String(p.id) ? 'var(--accent)' : 'transparent',color: String(rekapDraft.productId)===String(p.id) ? '#fff' : 'var(--text)',fontSize:12,fontWeight:600,cursor:'pointer'}}>
                  {p.name}
                </button>
              ))}
              {!products.filter((p)=>p.name.toLowerCase().includes(rekapProductQuery.toLowerCase())).length && <span style={{fontSize:11,color:'var(--muted)',padding:'4px 2px'}}>Produk tidak ditemukan.</span>}
            </div>
          )}
        </div>
      </label>
      <label>Supplier
        <div style={{position:'relative'}}>
          <button type="button" onClick={()=>setRekapSupplierDropdownOpen((o)=>!o)} disabled={suppliersForProduct(rekapDraft.productId).length <= 1 && !!rekapDraft.productId} style={{width:'100%',padding:'10px 12px',border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',color:'var(--text)',fontSize:12,fontWeight:600,textAlign:'left',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span>{rekapDraft.supplierId ? suppliers.find((s)=>String(s.id)===String(rekapDraft.supplierId))?.name || 'Pilih supplier' : 'Pilih supplier'}</span>
            <span style={{fontSize:10,color:'var(--muted)'}}>{rekapSupplierDropdownOpen ? '▲' : '▼'}</span>
          </button>
          {rekapSupplierDropdownOpen && (
            <div style={{marginTop:4,border:'1px solid var(--border)',borderRadius:11,background:'var(--surface-solid)',padding:8,boxShadow:'0 8px 24px rgba(0,0,0,.15)',display:'flex',flexDirection:'column',gap:6,maxHeight:200,overflow:'auto'}}>
              <input type="search" placeholder="Cari supplier..." value={rekapSupplierQuery} onChange={(e)=>setRekapSupplierQuery(e.target.value)} style={{padding:'8px 10px',border:'1px solid var(--border)',borderRadius:8,background:'var(--surface)',color:'var(--text)',fontSize:12}} />
              {suppliersForProduct(rekapDraft.productId).filter((s)=>s.name.toLowerCase().includes(rekapSupplierQuery.toLowerCase())).map((s)=>(
                <button type="button" key={s.id} onClick={()=>{ setRekapDraft((prev)=>({...prev, supplierId: String(s.id)})); setRekapSupplierDropdownOpen(false); }} style={{textAlign:'left',padding:'8px 10px',border:'none',borderRadius:8,background: String(rekapDraft.supplierId)===String(s.id) ? 'var(--accent)' : 'transparent',color: String(rekapDraft.supplierId)===String(s.id) ? '#fff' : 'var(--text)',fontSize:12,fontWeight:600,cursor:'pointer'}}>
                  {s.name}
                </button>
              ))}
              {!suppliersForProduct(rekapDraft.productId).filter((s)=>s.name.toLowerCase().includes(rekapSupplierQuery.toLowerCase())).length && <span style={{fontSize:11,color:'var(--muted)',padding:'4px 2px'}}>Supplier tidak ditemukan.</span>}
            </div>
          )}
        </div>
      <label>Jumlah<input type="number" min="1" value={rekapDraft.qty} onChange={(e)=>setRekapDraft({...rekapDraft,qty:e.target.value})} /></label>
      </label>
      <button className="primary-action" onClick={saveRekap}>Simpan rekap</button>
    </div>
  </section>
</div>}

{viewingRekap && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setViewingRekap(null); }}>
  <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-rekap-detail-title">
    <button className="modal-close" onClick={()=>setViewingRekap(null)} aria-label="Tutup detail"><CloseIcon className="admin-inline-icon"/></button>
    <div className="admin-editor">
      <div className="admin-list-head"><h2 id="admin-rekap-detail-title">Detail rekap</h2><button onClick={()=>setViewingRekap(null)}><CloseIcon className="admin-inline-icon" /></button></div>
      <div className="admin-detail-grid" style={{gridTemplateColumns:'1fr'}}>
        <div><span>Produk</span><b>{productName(viewingRekap.productId)}</b></div>
        <div><span>Supplier</span><b>{supplierName(viewingRekap.supplierId)}</b></div>
        <div><span>Tanggal</span><b>{new Date(viewingRekap.createdAt).toLocaleString('id-ID')}</b></div>
        <div><span>Jumlah</span><b>{viewingRekap.qty || 1}</b></div>
      </div>
      <div className="supplier-detail-actions">
        <button type="button" className="admin-delete" onClick={()=>{ deleteRekap(viewingRekap.id); setViewingRekap(null); }}>Hapus</button>
      </div>
    </div>
  </section>
</div>}

{viewingPaymentProof && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setViewingPaymentProof(null); }}>
  <section className="option-modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-payment-proof-detail-title">
    <button className="modal-close" onClick={()=>setViewingPaymentProof(null)} aria-label="Tutup detail"><CloseIcon className="admin-inline-icon"/></button>
    <div className="admin-editor">
      <div className="admin-list-head"><h2 id="admin-payment-proof-detail-title">Detail bukti pembayaran</h2><button onClick={()=>setViewingPaymentProof(null)}><CloseIcon className="admin-inline-icon" /></button></div>
      <div className="admin-detail-grid" style={{gridTemplateColumns:'1fr'}}>
        <div><span>Nomor pembayaran</span><b>{viewingPaymentProof.paymentCode}</b></div>
        <div><span>Total</span><b>{rupiah(viewingPaymentProof.total)}</b></div>
        <div><span>Tanggal</span><b>{new Date(viewingPaymentProof.createdAt).toLocaleString('id-ID')}</b></div>
        <div><span>Bukti pembayaran</span>{viewingPaymentProof.proofImage ? <img src={viewingPaymentProof.proofImage} alt="Bukti pembayaran" style={{maxWidth:'100%',borderRadius:12,marginTop:8}} /> : <b>-</b>}</div>
      </div>
      <div className="supplier-detail-actions">
        <button type="button" className="admin-delete" onClick={()=>{ deletePaymentProof(viewingPaymentProof.id); }}>Hapus</button>
      </div>
    </div>
  </section>
</div>}

{inviteModal && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setInviteModal(null); }}>
  <section className="option-modal admin-modal invite-modal" role="dialog" aria-modal="true" aria-labelledby="invite-modal-title">
    <button className="modal-close" onClick={()=>setInviteModal(null)} aria-label="Tutup"><CloseIcon className="admin-inline-icon" /></button>
    <div className="admin-editor">
      <div className="admin-list-head"><h2 id="invite-modal-title">{inviteModal.created ? 'Link siap dikirim' : 'Buat link testimoni'}</h2><button type="button" onClick={()=>setInviteModal(null)} aria-label="Tutup"><CloseIcon className="admin-inline-icon" /></button></div>
      {inviteModal.created ? <>
        <p className="admin-detail-note">Kirim link berikut ke customer. Link hanya bisa dipakai satu kali dan berlaku sampai {formatAdminDate(inviteModal.created.expiresAt)}.</p>
        <div className="invite-result"><span>{buildInviteUrl(inviteModal.created.token)}</span></div>
        <button type="button" className="primary-action" onClick={()=>copyInviteLink(inviteModal.created)}>{copiedToken===inviteModal.created.token ? 'Link tersalin' : 'Salin link'}</button>
        <button type="button" className="admin-cancel" onClick={()=>shareInviteWhatsApp(inviteModal.created)}>Kirim via WhatsApp</button>
        <button type="button" className="admin-cancel" onClick={()=>setInviteModal(null)}>Selesai</button>
      </> : <>
        <p className="admin-detail-note">Customer akan membuka halaman form testimoni khusus. Mereka tidak melihat akun atau panel admin.</p>
        <label>Masa berlaku<AdminDropdown value={inviteModal.expiresInDays} options={[{value:7,label:'7 hari'},{value:14,label:'14 hari'},{value:30,label:'30 hari'},{value:90,label:'90 hari'}]} onChange={(value)=>setInviteModal({...inviteModal,expiresInDays:Number(value)})} placeholder="Pilih masa berlaku" /></label>
        <button type="button" className="primary-action" onClick={createInvite} disabled={inviteSaving}>{inviteSaving ? 'Membuat link...' : 'Buat link testimoni'}</button>
        <button type="button" className="admin-cancel" onClick={()=>setInviteModal(null)}>Batal</button>
      </>}
    </div>
  </section>
</div>}

{confirmDialog && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{ if(event.target===event.currentTarget) setConfirmDialog(null); }}>
  <section className="option-modal confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-message">
    <span className="confirm-dialog-icon"><CloseIcon className="confirm-dialog-glyph" /></span>
    <h2 id="confirm-dialog-title">{confirmDialog.title}</h2>
    <p id="confirm-dialog-message">{confirmDialog.message}</p>
    <div className="confirm-dialog-actions">
      <button type="button" className="admin-cancel" onClick={()=>setConfirmDialog(null)}>Batal</button>
      <button type="button" className="confirm-dialog-delete" onClick={()=>{ const run = confirmDialog.action; setConfirmDialog(null); if (run) run(); }}>{confirmDialog.confirmLabel || 'Hapus'}</button>
    </div>
  </section>
</div>}
{optionProduct && <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOptionProduct(null)}}><section className="option-modal" role="dialog" aria-modal="true" aria-labelledby="option-title"><button className="modal-close" onClick={()=>setOptionProduct(null)} aria-label="Tutup"><CloseIcon className="admin-inline-icon" /></button><div className="option-product-head"><img src={getImageSrc(optionProduct.image)} alt={optionProduct.name}/><div><span className="heading-kicker">PILIH PAKET</span><h2 id="option-title">{optionProduct.name}</h2><p>Pilih durasi subscription yang kamu inginkan.</p></div></div><div className="variant-list">{(optionProduct.variants||[{label:'1 bulan',price:optionProduct.price}]).map(v=><button type="button" className={selectedVariant===v.label?'variant-option selected':'variant-option'} key={v.label} onClick={()=>setSelectedVariant(v.label)}><span className="variant-radio"/><span className="variant-label"><b>{v.label}</b><small>{v.description||'Akses premium'}</small></span><strong>{rupiah(v.price)}</strong></button>)}</div><div className="modal-bottom"><div><small>Total per item</small><b>{rupiah(optionProduct.variants?.find(v=>v.label===selectedVariant)?.price||optionProduct.price)}</b></div><button className="primary-action" onClick={addSelectedToCart}>Tambah ke cart <span><HeartIcon className="inline-heart" /></span></button></div></section></div>}
      <img className="cloud cloud-bottom-left reveal" src={cloudBottomLeftImg} alt="" aria-hidden="true" />
      <img className="cloud cloud-bottom-right reveal" src={cloudBottomRightImg} alt="" aria-hidden="true" /><div className={toast?'toast show':'toast'} role="status" aria-live="polite">{toast}</div>
    </main>
    {showInitialLoader && <LoadingScreen assets={loadingAssets} ready={!dataLoading} onComplete={() => setShowInitialLoader(false)} />}
  </>;
}
