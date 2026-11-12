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
import { CartIcon, ChevronIcon, SunIcon, GridIcon, HeartIcon, ListIcon, MoonIcon, SearchIcon, SparkleFour, StarFive } from './icons';

const products = [
  { id: 1, name: 'Cute Bunny Plush', price: 99000, image: bunnyImg },
  { id: 2, name: 'Pastel Tumbler', price: 59000, image: tumblerImg },
  { id: 3, name: 'Cat Cushion', price: 79000, image: catImg },
];
const slides = [
  { title: <>Discover<br />the Best Deals!</>, caption: 'Shop smarter, live better', image: heroBagImg, tone: 'lavender' },
  { title: <>Little Things,<br />Big Happiness</>, caption: 'Find your everyday favorites', image: promoGiftImg, tone: 'pink' },
  { title: <>Make Every Day<br />a Little Brighter</>, caption: 'Lovely picks for lovely days', image: promoCalendarImg, tone: 'cream' },
];
const rupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function App() {
  const [query, setQuery] = useState('');
  const [view, setView] = useState('grid');
  const [theme, setTheme] = useState(() => localStorage.getItem('pim-locusz-theme') || 'light');
  const [liked, setLiked] = useState([1, 2, 3]);
  const [slide, setSlide] = useState(0);
  const [cart, setCart] = useState({});
  const [toast, setToast] = useState('');
  const [page, setPage] = useState('home');
  const [customer, setCustomer] = useState({ name: '', phone: '', email: '', address: '', note: '', payment: 'Transfer bank' });
  const [orderDone, setOrderDone] = useState(false);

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
  }, [page]);

  const cartItems = useMemo(() => products.filter(p => cart[p.id] > 0).map(p => ({ ...p, qty: cart[p.id] })), [cart]);
  const totalQty = cartItems.reduce((sum, p) => sum + p.qty, 0);
  const subtotal = cartItems.reduce((sum, p) => sum + p.price * p.qty, 0);
  const shipping = subtotal >= 150000 ? 0 : subtotal > 0 ? 12000 : 0;
  const total = subtotal + shipping;
  const visibleProducts = useMemo(() => products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())), [query]);
  const toggleLike = (id) => setLiked((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
  const addToCart = (id, name) => { setCart(old => ({ ...old, [id]: (old[id] || 0) + 1 })); setToast(name + ' ditambahkan ke keranjang'); };
  const changeQty = (id, delta) => setCart(old => { const next = (old[id] || 0) + delta; if (next <= 0) { const copy = { ...old }; delete copy[id]; return copy; } return { ...old, [id]: next }; });
  const scrollToProducts = () => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const goSlide = (index) => setSlide((index + slides.length) % slides.length);
  const goHome = () => { setPage('home'); setOrderDone(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goCart = () => { setPage('cart'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goCheckout = () => { if (!cartItems.length) return; setPage('checkout'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const placeOrder = (e) => { e.preventDefault(); setOrderDone(true); setCart({}); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const Header = () => <header className="topbar"><button className="brand-mark brand-button" onClick={goHome}><SparkleFour color="#fff" outline="#c18cf0" /><span>locusz<span className="brand-dot">.</span></span></button><div className="top-actions"><button className="icon-btn cart-btn" aria-label="Keranjang" onClick={goCart}><CartIcon className="icon" />{totalQty > 0 && <b>{totalQty}</b>}</button><button className={`theme-toggle ${theme === 'dark' ? 'is-dark' : ''}`} role="switch" aria-checked={theme === 'dark'} aria-label="Toggle dark mode" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}><span className="theme-toggle-track"><span className="theme-toggle-thumb">{theme === 'dark' ? <MoonIcon /> : <SunIcon />}</span></span></button></div></header>;
  const Breadcrumb = ({ current }) => <div className="crumb"><button onClick={goHome}>Home</button><span>›</span><b>{current}</b></div>;
  const Summary = ({ compact = false }) => <aside className={`order-summary ${compact ? 'compact' : ''}`}><h2>Ringkasan pesanan <span>♡</span></h2><div className="summary-lines"><div><span>Subtotal ({totalQty} item)</span><b>{rupiah(subtotal)}</b></div><div><span>Pengiriman</span><b>{rupiah(shipping)}</b></div></div><div className="summary-total"><span>Total pembayaran</span><strong>{rupiah(total)}</strong></div>{!compact && <p className="summary-note">♡ Gratis ongkir untuk pembelian di atas Rp150.000</p>}</aside>;

  return <main className="app-shell">
    <div className="ambient ambient-one" aria-hidden="true" /><div className="ambient ambient-two" aria-hidden="true" />
    <img className="cloud cloud-top" src={cloudTopImg} alt="" aria-hidden="true" />
    <Header />
    {page === 'home' && <>
      <section className="hero-section" aria-label="Promo utama"><div className="carousel-stage">{slides.map((item,index) => { const position = index === slide ? 'active' : index === (slide+1)%slides.length ? 'right' : 'left'; return <article key={index} className={`hero-card ${item.tone} ${position}`} aria-hidden={index !== slide}><div className="hero-copy"><span className="eyebrow"><SparkleFour /> NEW SEASON · NEW FINDS</span><h1>{item.title}</h1><button className="hero-pill" onClick={scrollToProducts}>{item.caption}<HeartIcon className="tiny-heart" /></button></div><img className="hero-art" src={item.image} alt="" /><span className="hero-spark spark-a">✦</span><span className="hero-spark spark-b">✧</span></article>;})}<button className="carousel-arrow prev" aria-label="Banner sebelumnya" onClick={() => goSlide(slide-1)}><ChevronIcon /></button><button className="carousel-arrow next" aria-label="Banner berikutnya" onClick={() => goSlide(slide+1)}><ChevronIcon /></button></div><div className="dots" role="tablist">{slides.map((_,n)=><button key={n} className={slide===n?'dot active':'dot'} onClick={()=>goSlide(n)} aria-label={`Slide ${n+1}`} />)}</div></section>
      <section className="promos"><article className="promo promo-pink"><img className="promo-art gift" src={promoGiftImg} alt="" /><SparkleFour className="promo-spark" color="#fff" outline="#fff" /><h2>Browse<br/>Collection</h2><button className="promo-arrow" onClick={scrollToProducts} aria-label="Lihat koleksi"><ChevronIcon /></button></article><article className="promo promo-cream"><img className="promo-art calendar" src={promoCalendarImg} alt="" /><span className="ribbon" /><StarFive className="promo-spark" color="#ffe7a1" outline="#f5c560" /><h2>Your<br/>Schedule</h2><button className="promo-arrow" onClick={scrollToProducts} aria-label="Lihat jadwal"><ChevronIcon /></button></article></section>
      <section className="catalog-section"><label className="search"><SparkleFour className="search-star" color="#ffde86" outline="#f6c25f" /><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search for products..." aria-label="Cari produk" /><SearchIcon className="search-icon" /></label><div className="toolbar"><div className="view-switch"><button className={view==='grid'?'view-btn selected':'view-btn'} onClick={()=>setView('grid')} aria-label="Tampilan kisi"><GridIcon /></button><button className={view==='list'?'view-btn selected':'view-btn'} onClick={()=>setView('list')} aria-label="Tampilan daftar"><ListIcon /></button></div><div className="available"><StarFive color="#ffd873" outline="#f3b74c" />{visibleProducts.length} produk tersedia</div></div><div className="title-row" id="catalog"><ShopArt className="shop-art" /><h2>Our Products</h2><span className="title-rays"><i/><i/><i/></span></div><section className={`products ${view}`}>{visibleProducts.map(p=><article className="product" key={p.id}><div className="product-media"><img src={p.image} alt={p.name}/><button className={liked.includes(p.id)?'heart liked':'heart'} onClick={()=>toggleLike(p.id)} aria-label={`Simpan ${p.name}`}><HeartIcon filled={liked.includes(p.id)}/></button></div><div className="product-info"><h3>{p.name}</h3><strong className="price">{rupiah(p.price)}</strong><button className="buy" onClick={()=>addToCart(p.id,p.name)}><CartIcon className="buy-cart"/>Tambah ke cart</button></div></article>)}{visibleProducts.length===0&&<p className="empty">Produk tidak ditemukan. Coba kata kunci lain.</p>}</section></section>
    </>}
    {page === 'cart' && <section className="flow-page"><Breadcrumb current="Cart"/><div className="page-heading"><span className="heading-kicker">YOUR LITTLE HAUL</span><h1>My Cart <span>♡</span></h1><p>Barang lucu pilihanmu, siap dibawa pulang.</p></div>{cartItems.length ? <div className="cart-layout"><section className="cart-list"><div className="cart-list-head"><b>Produk</b><span>{totalQty} item di keranjang</span></div>{cartItems.map(p=><article className="cart-item" key={p.id}><div className="cart-thumb"><img src={p.image} alt={p.name}/></div><div className="cart-item-info"><h3>{p.name}</h3><small>Pastel collection · ready stock</small><strong>{rupiah(p.price)}</strong><button className="remove-item" onClick={()=>changeQty(p.id,-p.qty)}>Hapus</button></div><div className="qty-control"><button onClick={()=>changeQty(p.id,-1)} aria-label="Kurangi">−</button><b>{p.qty}</b><button onClick={()=>changeQty(p.id,1)} aria-label="Tambah">+</button></div><b className="line-total">{rupiah(p.price*p.qty)}</b></article>)}<button className="continue-shopping" onClick={goHome}>← Lanjut belanja</button></section><div className="cart-side"><Summary/><button className="primary-action" onClick={goCheckout}>Lanjut ke checkout <span>♡</span></button><p className="secure-note">✧ Checkout aman & nyaman</p></div></div>:<div className="empty-cart"><div className="empty-basket">♡</div><h2>Keranjangmu masih kosong</h2><p>Belum ada little things yang kamu pilih.</p><button className="primary-action" onClick={goHome}>Jelajahi produk <span>→</span></button></div>}</section>}
    {page === 'checkout' && <section className="flow-page"><Breadcrumb current="Checkout"/>{orderDone ? <div className="success-order"><div className="success-heart">♡</div><span className="heading-kicker">ORDER RECEIVED</span><h1>Yay, pesananmu tercatat!</h1><p>Terima kasih sudah memilih Locusz. Detail pesanan akan kami konfirmasi melalui kontak yang kamu isi.</p><button className="primary-action" onClick={goHome}>Kembali ke toko <span>→</span></button></div>:<><div className="page-heading"><span className="heading-kicker">ONE STEP CLOSER</span><h1>Checkout <span>✧</span></h1><p>Lengkapi detailnya, lalu little things siap menuju rumahmu.</p></div><form className="checkout-layout" onSubmit={placeOrder}><section className="checkout-form"><div className="form-card"><div className="form-title"><span>01</span><div><h2>Informasi penerima</h2><p>Siapa yang akan menerima paket ini?</p></div></div><div className="field-grid"><label>Nama lengkap<input required value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} placeholder="Nama penerima"/></label><label>Nomor WhatsApp<input required type="tel" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})} placeholder="08xxxxxxxxxx"/></label><label className="full-field">Email (opsional)<input type="email" value={customer.email} onChange={e=>setCustomer({...customer,email:e.target.value})} placeholder="nama@email.com"/></label><label className="full-field">Alamat lengkap<textarea required rows="3" value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})} placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota, kode pos"/></label><label className="full-field">Catatan untuk pesanan (opsional)<input value={customer.note} onChange={e=>setCustomer({...customer,note:e.target.value})} placeholder="Patokan alamat atau pesan tambahan"/></label></div></div><div className="form-card"><div className="form-title"><span>02</span><div><h2>Metode pembayaran</h2><p>Pilih cara pembayaran yang nyaman.</p></div></div><div className="payment-options">{['Transfer bank','QRIS','E-wallet'].map(method=><label className={customer.payment===method?'payment-option chosen':'payment-option'} key={method}><input type="radio" name="payment" value={method} checked={customer.payment===method} onChange={e=>setCustomer({...customer,payment:e.target.value})}/><span className="payment-icon">{method==='Transfer bank'?'▤':method==='QRIS'?'▦':'♡'}</span><span><b>{method}</b><small>{method==='Transfer bank'?'BCA, BNI, Mandiri':method==='QRIS'?'Scan kode QR':'OVO, GoPay, DANA'}</small></span><span className="radio-dot"/></label>)}</div></div></section><aside className="checkout-side"><div className="form-card checkout-review"><div className="form-title"><span>03</span><div><h2>Pesananmu</h2><p>{totalQty} item pilihan</p></div></div>{cartItems.map(p=><div className="review-item" key={p.id}><img src={p.image} alt={p.name}/><div><b>{p.name}</b><small>Qty {p.qty}</small></div><strong>{rupiah(p.price*p.qty)}</strong></div>)}<Summary compact/><button className="primary-action submit-order" type="submit">Buat pesanan <span>♡</span></button><p className="secure-note">Dengan membuat pesanan, kamu menyetujui detail di atas.</p></div><button type="button" className="back-cart" onClick={goCart}>← Kembali ke keranjang</button></aside></form></>}</section>}
    <img className="cloud cloud-bottom" src={cloudBottomImg} alt="" aria-hidden="true"/><div className={toast?'toast show':'toast'} role="status" aria-live="polite">{toast}</div>
  </main>;
}
