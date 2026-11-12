import { useEffect, useMemo, useState } from 'react';
import './styles.css';
import bunnyImg from './assets/product-bunny.png';
import tumblerImg from './assets/product-tumbler.png';
import catImg from './assets/product-cat.png';
import cloudTopImg from './assets/cloud-top.png';
import cloudBottomImg from './assets/cloud-bottom.png';
import heroBagImg from './assets/hero-bag.png';
import promoGiftImg from './assets/promo-gift.png';
import promoCalendarImg from './assets/promo-calendar.png';
import { ShopArt } from './illustrations';
import {
  CartIcon,
  ChevronIcon,
  SunIcon,
  GridIcon,
  HeartIcon,
  ListIcon,
  MoonIcon,
  SearchIcon,
  SparkleFour,
  StarFive,
  StatusIcons,
} from './icons';

const DESIGN_WIDTH = 425;
const DESIGN_HEIGHT = 926;

const products = [
  { id: 1, name: 'Cute Bunny Plush', price: 'Rp 99.000', image: bunnyImg },
  { id: 2, name: 'Pastel Tumbler', price: 'Rp 59.000', image: tumblerImg },
  { id: 3, name: 'Cat Cushion', price: 'Rp 79.000', image: catImg },
];

const decor = [
  { kind: 'sparkleWhite', left: 158, top: 92, size: 15 },
  { kind: 'gold4', left: 264, top: 112, size: 18 },
  { kind: 'sparklePurple', left: 396, top: 298, size: 15 },
  { kind: 'gold5', left: 20, top: 318, size: 13 },
];

function DecorStar({ kind, left, top, size }) {
  const common = { className: 'deco', style: { left, top, width: size, height: size } };
  if (kind === 'gold5') return <StarFive {...common} color="#FFD873" outline="#F3B74C" />;
  if (kind === 'pink5') return <StarFive {...common} color="#FFA9D9" outline="#F07FC0" />;
  if (kind === 'sparkleWhite')
    return <SparkleFour {...common} color="#FFFFFF" outline="#CBA7F2" />;
  if (kind === 'sparklePurple')
    return <SparkleFour {...common} color="#E6CDFC" outline="#B183F0" />;
  return <SparkleFour {...common} color="#FFE7A1" outline="#F5C560" />;
}

export default function App() {
  const [query, setQuery] = useState('');
  const [view, setView] = useState('grid');
  const [theme, setTheme] = useState(() => localStorage.getItem('pim-locusz-theme') || 'light');
  const [liked, setLiked] = useState([1, 2, 3]);
  const [slide, setSlide] = useState(0);
  const [cart, setCart] = useState(0);
  const [toast, setToast] = useState('');
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () => setScale(Math.min(1, window.innerWidth / DESIGN_WIDTH));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );

  useEffect(() => {
    localStorage.setItem('pim-locusz-theme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleLike = (id) =>
    setLiked((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));

  const addToCart = (name) => {
    setCart((c) => c + 1);
    setToast(`${name} ditambahkan ke keranjang`);
  };

  const scrollToProducts = () =>
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="viewport" style={{ height: DESIGN_HEIGHT * scale }}>
      <div
        className={`stage ${theme === 'dark' ? 'dark-theme' : ''}`}
        style={{
          transform: `scale(${scale})`,
        }}
      >
        <div className="bg" aria-hidden="true" />

        <img className="cloud cloud-top" src={cloudTopImg} alt="" aria-hidden="true" />

        {decor.map((d, i) => (
          <DecorStar key={i} {...d} />
        ))}

        <header className="statusbar">
          <span className="clock">9:41</span>
          <StatusIcons />
        </header>

        <div className="top-actions">
          <button
            className="icon-btn cart-btn"
            aria-label="Keranjang"
            onClick={() => setToast(cart ? `${cart} item di keranjang` : 'Keranjang masih kosong')}
          >
            <CartIcon className="icon" />
            {cart > 0 && <b>{cart}</b>}
          </button>
          <button
            className={`theme-toggle ${theme === 'dark' ? 'is-dark' : ''}`}
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label="Aktifkan mode malam"
            title={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode malam'}
            onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
          >
            <span className="theme-toggle-track">
              <span className="theme-toggle-thumb">{theme === 'dark' ? <MoonIcon /> : <SunIcon />}</span>
            </span>
          </button>
        </div>

        <section className="hero" aria-label="Promo utama">
          <div className="hero-card">
            <div className="hero-inner">
              <div className="hero-copy">
                <h1>
                  Discover
                  <br />
                  the Best Deals!
                </h1>
                <button className="hero-pill" onClick={scrollToProducts}>
                  Shop smarter, live better <HeartIcon className="tiny-heart" />
                </button>
              </div>
              <img className="hero-bag" src={heroBagImg} alt="" aria-hidden="true" />
              <span className="glow-star star-a" aria-hidden="true">✦</span>
              <span className="glow-star star-b" aria-hidden="true">✦</span>
              <span className="glow-star star-c" aria-hidden="true">✦</span>
            </div>
          </div>
        </section>

        <div className="dots" role="tablist" aria-label="Slide promo">
          {[0, 1, 2].map((n) => (
            <button
              key={n}
              className={slide === n ? 'dot active' : 'dot'}
              onClick={() => setSlide(n)}
              role="tab"
              aria-selected={slide === n}
              aria-label={`Slide ${n + 1}`}
            />
          ))}
        </div>

        <section className="promos" aria-label="Pintasan">
          <article className="promo promo-pink">
            <img className="promo-art gift" src={promoGiftImg} alt="" aria-hidden="true" />
            <StarFive className="promo-star promo-star-gold" color="#FFE7A1" outline="#F5C560" />
            <SparkleFour className="promo-star promo-star-purple" color="#E9D3FD" outline="#B78DF0" />
            <SparkleFour className="promo-star promo-star-white" color="#FFFFFF" outline="#FFFFFF" />
            <h2>
              Browse
              <br />
              Collection
            </h2>
            <button className="promo-arrow" onClick={scrollToProducts} aria-label="Lihat koleksi">
              <ChevronIcon />
            </button>
          </article>

          <article className="promo promo-cream">
            <img className="promo-art calendar" src={promoCalendarImg} alt="" aria-hidden="true" />
            <span className="ribbon" aria-hidden="true" />
            <StarFive className="promo-star cal-star-one" color="#FFE7A1" outline="#F5C560" />
            <StarFive className="promo-star cal-star-two" color="#FFE7A1" outline="#F5C560" />
            <SparkleFour className="promo-star cal-star-white" color="#FFFFFF" outline="#FFFFFF" />
            <h2>
              Your
              <br />
              Schedule
            </h2>
            <button className="promo-arrow" onClick={scrollToProducts} aria-label="Lihat jadwal">
              <ChevronIcon />
            </button>
          </article>
        </section>

        <label className="search">
          <SparkleFour className="search-star" color="#FFDE86" outline="#F6C25F" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for products..."
            aria-label="Cari produk"
          />
          <SearchIcon className="search-icon" />
        </label>

        <div className="toolbar">
          <div className="view-switch" role="group" aria-label="Tata letak produk">
<button
              className={view === 'grid' ? 'view-btn selected' : 'view-btn'}
              onClick={() => setView('grid')}
              aria-label="Tampilan kisi"
              aria-pressed={view === 'grid'}
            >
              <GridIcon />
            </button>
            <button
              className={view === 'list' ? 'view-btn selected' : 'view-btn'}
              onClick={() => setView('list')}
              aria-label="Tampilan daftar horizontal"
              aria-pressed={view === 'list'}
            >
              <ListIcon />
            </button>
          </div>
          <div className="available">
            <StarFive color="#FFD873" outline="#F3B74C" />
            {visibleProducts.length} produk tersedia
          </div>
        </div>

        <div className="title-row" id="catalog">
          <ShopArt className="shop-art" />
          <h2>Our Products</h2>
          <span className="title-rays" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </div>

        <section className={`products ${view}`} aria-label="Produk">
          {visibleProducts.map((p) => (
            <article className="product" key={p.id}>
              <div className="product-media">
                <img src={p.image} alt={p.name} />
                <button
                  className={liked.includes(p.id) ? 'heart liked' : 'heart'}
                  onClick={() => toggleLike(p.id)}
                  aria-label={`Simpan ${p.name} ke favorit`}
                  aria-pressed={liked.includes(p.id)}
                >
                  <HeartIcon filled={liked.includes(p.id)} />
                </button>
              </div>
              <h3>{p.name}</h3>
              <strong className="price">{p.price}</strong>
              <button className="buy" onClick={() => addToCart(p.name)}>
                <CartIcon className="buy-cart" />
                Beli
              </button>
            </article>
          ))}
          {visibleProducts.length === 0 && (
            <p className="empty">Produk tidak ditemukan. Coba kata kunci lain.</p>
          )}
        </section>

        <img
          className="cloud cloud-bottom"
          src={cloudBottomImg}
          alt=""
          aria-hidden="true"
        />

        <div className={toast ? 'toast show' : 'toast'} role="status" aria-live="polite">
          {toast}
        </div>
      </div>
    </div>
  );
}
