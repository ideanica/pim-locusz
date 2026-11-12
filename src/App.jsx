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
import { CartIcon, ChevronIcon, SunIcon, GridIcon, HeartIcon, ListIcon, MoonIcon, SearchIcon, SparkleFour, StarFive, StatusIcons } from './icons';

const products = [
  { id: 1, name: 'Cute Bunny Plush', price: 'Rp 99.000', image: bunnyImg },
  { id: 2, name: 'Pastel Tumbler', price: 'Rp 59.000', image: tumblerImg },
  { id: 3, name: 'Cat Cushion', price: 'Rp 79.000', image: catImg },
];
const slides = [
  { title: <>Discover<br />the Best Deals!</>, caption: 'Shop smarter, live better', image: heroBagImg, tone: 'lavender' },
  { title: <>Little Things,<br />Big Happiness</>, caption: 'Find your everyday favorites', image: promoGiftImg, tone: 'pink' },
  { title: <>Make Every Day<br />a Little Brighter</>, caption: 'Lovely picks for lovely days', image: promoCalendarImg, tone: 'cream' },
];

export default function App() {
  const [query, setQuery] = useState('');
  const [view, setView] = useState('grid');
  const [theme, setTheme] = useState(() => localStorage.getItem('pim-locusz-theme') || 'light');
  const [liked, setLiked] = useState([1, 2, 3]);
  const [slide, setSlide] = useState(0);
  const [cart, setCart] = useState(0);
  const [toast, setToast] = useState('');

  useEffect(() => {
    localStorage.setItem('pim-locusz-theme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const visibleProducts = useMemo(() => products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())), [query]);
  const toggleLike = (id) => setLiked((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
  const addToCart = (name) => { setCart((c) => c + 1); setToast(name + ' ditambahkan ke keranjang'); };
  const scrollToProducts = () => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const goSlide = (index) => setSlide((index + slides.length) % slides.length);

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <img className="cloud cloud-top" src={cloudTopImg} alt="" aria-hidden="true" />
      <header className="topbar">
        <div className="brand-mark"><SparkleFour color="#fff" outline="#c18cf0" /><span>locusz<span className="brand-dot">.</span></span></div>
        <div className="top-actions">
          <button className="icon-btn cart-btn" aria-label="Keranjang" onClick={() => setToast(cart ? cart + ' item di keranjang' : 'Keranjang masih kosong')}>
            <CartIcon className="icon" />{cart > 0 && <b>{cart}</b>}
          </button>
          <button className={`theme-toggle ${theme === 'dark' ? 'is-dark' : ''}`} role="switch" aria-checked={theme === 'dark'} aria-label="Toggle dark mode" title={theme === 'dark' ? 'Mode terang' : 'Mode malam'} onClick={() => setTheme((t) => t === 'dark' ? 'light' : 'dark')}>
            <span className="theme-toggle-track"><span className="theme-toggle-thumb">{theme === 'dark' ? <MoonIcon /> : <SunIcon />}</span></span>
          </button>
        </div>
      </header>

      <section className="hero-section" aria-label="Promo utama">
        <div className="carousel-stage">
          {slides.map((item, index) => {
            const position = index === slide ? 'active' : index === (slide + 1) % slides.length ? 'right' : 'left';
            return <article key={index} className={`hero-card ${item.tone} ${position}`} aria-hidden={index !== slide}>
              <div className="hero-copy"><span className="eyebrow"><SparkleFour /> NEW SEASON · NEW FINDS</span><h1>{item.title}</h1><button className="hero-pill" onClick={scrollToProducts}>{item.caption}<HeartIcon className="tiny-heart" /></button></div>
              <img className="hero-art" src={item.image} alt="" />
              <span className="hero-spark spark-a">✦</span><span className="hero-spark spark-b">✧</span>
            </article>;
          })}
          <button className="carousel-arrow prev" aria-label="Banner sebelumnya" onClick={() => goSlide(slide - 1)}><ChevronIcon /></button>
          <button className="carousel-arrow next" aria-label="Banner berikutnya" onClick={() => goSlide(slide + 1)}><ChevronIcon /></button>
        </div>
        <div className="dots" role="tablist" aria-label="Slide promo">{slides.map((_, n) => <button key={n} className={slide === n ? 'dot active' : 'dot'} onClick={() => goSlide(n)} role="tab" aria-selected={slide === n} aria-label={`Slide ${n + 1}`} />)}</div>
      </section>

      <section className="promos" aria-label="Pintasan">
        <article className="promo promo-pink"><img className="promo-art gift" src={promoGiftImg} alt="" /><SparkleFour className="promo-spark" color="#fff" outline="#fff" /><h2>Browse<br />Collection</h2><button className="promo-arrow" onClick={scrollToProducts} aria-label="Lihat koleksi"><ChevronIcon /></button></article>
        <article className="promo promo-cream"><img className="promo-art calendar" src={promoCalendarImg} alt="" /><span className="ribbon" /><StarFive className="promo-spark" color="#ffe7a1" outline="#f5c560" /><h2>Your<br />Schedule</h2><button className="promo-arrow" onClick={scrollToProducts} aria-label="Lihat jadwal"><ChevronIcon /></button></article>
      </section>

      <section className="catalog-section" aria-label="Katalog produk">
        <label className="search"><SparkleFour className="search-star" color="#ffde86" outline="#f6c25f" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for products..." aria-label="Cari produk" /><SearchIcon className="search-icon" /></label>
        <div className="toolbar"><div className="view-switch" role="group" aria-label="Tata letak produk">
          <button className={view === 'grid' ? 'view-btn selected' : 'view-btn'} onClick={() => setView('grid')} aria-label="Tampilan kisi" aria-pressed={view === 'grid'}><GridIcon /></button>
          <button className={view === 'list' ? 'view-btn selected' : 'view-btn'} onClick={() => setView('list')} aria-label="Tampilan daftar" aria-pressed={view === 'list'}><ListIcon /></button>
        </div><div className="available"><StarFive color="#ffd873" outline="#f3b74c" />{visibleProducts.length} produk tersedia</div></div>
        <div className="title-row" id="catalog"><ShopArt className="shop-art" /><h2>Our Products</h2><span className="title-rays"><i /><i /><i /></span></div>
        <section className={`products ${view}`} aria-label="Produk">
          {visibleProducts.map((p) => <article className="product" key={p.id}><div className="product-media"><img src={p.image} alt={p.name} /><button className={liked.includes(p.id) ? 'heart liked' : 'heart'} onClick={() => toggleLike(p.id)} aria-label={`Simpan ${p.name} ke favorit`} aria-pressed={liked.includes(p.id)}><HeartIcon filled={liked.includes(p.id)} /></button></div><div className="product-info"><h3>{p.name}</h3><strong className="price">{p.price}</strong><button className="buy" onClick={() => addToCart(p.name)}><CartIcon className="buy-cart" />Beli</button></div></article>)}
          {visibleProducts.length === 0 && <p className="empty">Produk tidak ditemukan. Coba kata kunci lain.</p>}
        </section>
      </section>
      <img className="cloud cloud-bottom" src={cloudBottomImg} alt="" aria-hidden="true" />
      <div className={toast ? 'toast show' : 'toast'} role="status" aria-live="polite">{toast}</div>
    </main>
  );
}
