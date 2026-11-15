import { useEffect, useMemo, useState } from 'react';
import './styles.css';
import { ShopArt, GiftArt, CalendarArt, Cloudscape, BannerArt, ProductArt } from './illustrations';
import { CartIcon, ChevronIcon, SunIcon, GridIcon, HeartIcon, ListIcon, MoonIcon, SearchIcon, SparkleFour, StarFive } from './icons';

const initialProducts = [
  { id: 1, name: 'Cute Bunny Plush', price: 25000, visual: 'bunny', variants: [{label:'1 bulan',price:25000},{label:'3 bulan',price:65000},{label:'6 bulan',price:120000},{label:'12 bulan',price:220000}] },
  { id: 2, name: 'Pastel Tumbler', price: 18000, visual: 'tumbler', variants: [{label:'1 bulan',price:18000},{label:'3 bulan',price:48000},{label:'6 bulan',price:90000},{label:'12 bulan',price:165000}] },
  { id: 3, name: 'Cat Cushion', price: 30000, visual: 'cushion', variants: [{label:'1 bulan',price:30000},{label:'3 bulan',price:80000},{label:'6 bulan',price:150000},{label:'12 bulan',price:275000}] },
];
const initialSlides = [
  { id: 'slide-1', title: 'Discover|the Best Deals!', caption: 'Shop smarter, live better', art: 'bag', tone: 'lavender' },
  { id: 'slide-2', title: 'Little Things,|Big Happiness', caption: 'Find your everyday favorites', art: 'gift', tone: 'pink' },
  { id: 'slide-3', title: 'Make Every Day|a Little Brighter', caption: 'Lovely picks for lovely days', art: 'calendar', tone: 'cream' },
];
const rupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function App() {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('locusz-products') || 'null');
      return Array.isArray(saved) ? saved.map((item, i) => {
        const { image, ...product } = item;
        return { ...product, visual: product.visual || ['bunny', 'tumbler', 'cushion'][i % 3] };
      }) : initialProducts;
    } catch { return initialProducts; }
  });
  const [slides, setSlides] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('locusz-slides') || 'null');
      return Array.isArray(saved) ? saved.map((item, i) => {
        const { image, ...slideItem } = item;
        const fallback = initialSlides[i % initialSlides.length];
        return { ...fallback, ...slideItem, title: typeof item.title === 'string' ? item.title : fallback.title, art: slideItem.art || fallback.art, tone: slideItem.tone || fallback.tone };
      }) : initialSlides;
    } catch { return initialSlides; }
  });
  const [adminTab,setAdminTab]=useState('products');
  const [editingProduct,setEditingProduct]=useState(null);
  const [editingSlide,setEditingSlide]=useState(0);
  const [view, setView] = useState('grid');
  const [theme, setTheme] = useState(() => localStorage.getItem('pim-locusz-theme') || 'light');
  const [liked, setLiked] = useState([1, 2, 3]);
  const [slide, setSlide] = useState(0);
  const [cart, setCart] = useState({});
  const [toast, setToast] = useState('');
  const [page, setPage] = useState('home');
  const [customer, setCustomer] = useState({ name: '', phone: '', email: '', address: '', note: '', payment: 'Transfer bank' });
  const [orderDone, setOrderDone] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [optionProduct, setOptionProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState('1 bulan');

  useEffect(() => { localStorage.setItem('locusz-products',JSON.stringify(products)); },[products]);
  useEffect(() => { localStorage.setItem('locusz-slides',JSON.stringify(slides)); },[slides]);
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
    if (page !== 'home' || slides.length < 2) return;
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [page, slides.length]);
  useEffect(() => {
    setSlide((current) => Math.min(current, Math.max(0, slides.length - 1)));
  }, [slides.length]);

  const cartItems = useMemo(() => Object.entries(cart).filter(([,qty])=>qty>0).map(([key,qty])=>{ const [productId,variant]=key.split('|'); const p=products.find(x=>x.id===Number(productId)); const price=p?.variants?.find(v=>v.label===variant)?.price ?? p?.price ?? 0; return {...p,cartKey:key,variant,price,qty}; }).filter(p=>p.id), [cart]);
  const totalQty = cartItems.reduce((sum, p) => sum + p.qty, 0);
  const subtotal = cartItems.reduce((sum, p) => sum + p.price * p.qty, 0);
  const shipping = subtotal >= 150000 ? 0 : subtotal > 0 ? 12000 : 0;
  const total = subtotal + shipping;
  const visibleProducts = useMemo(() => products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())), [products, query]);
  const toggleLike = (id) => setLiked((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
  const openProductOptions = (product) => { setOptionProduct(product); setSelectedVariant(product.variants?.[0]?.label || '1 bulan'); };
  const addSelectedToCart = () => { if(!optionProduct)return; const variant=optionProduct.variants?.find(v=>v.label===selectedVariant); const key=optionProduct.id+'|'+selectedVariant; setCart(old=>({...old,[key]:(old[key]||0)+1})); setToast(optionProduct.name+' · '+selectedVariant+' ditambahkan'); setOptionProduct(null); };
  const changeQty = (key, delta) => setCart(old => { const next = (old[key] || 0) + delta; if (next <= 0) { const copy = { ...old }; delete copy[key]; return copy; } return { ...old, [key]: next }; });
  const scrollToProducts = () => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const goSlide = (index) => { if (slides.length) setSlide((index + slides.length) % slides.length); };
  const goHome = () => { setPage('home'); setOrderDone(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goAdmin=()=>{setPage('admin');window.scrollTo({top:0,behavior:'smooth'});};
  const goCart = () => { setPage('cart'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goCheckout = () => { if (!cartItems.length) return; setPage('checkout'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleProofUpload = (e) => { const file=e.target.files?.[0]; if(!file)return; setProofFile(file); setProofPreview(URL.createObjectURL(file)); };
  const sendOrderWhatsApp = (e) => { e.preventDefault(); if(!proofFile)return; const lines=['Halo Locusz! Saya ingin konfirmasi pesanan:','',...cartItems.map(p=>`- ${p.name} x${p.qty} = ${rupiah(p.price*p.qty)}`),'',`Subtotal: ${rupiah(subtotal)}`,`Ongkir: ${rupiah(shipping)}`,`TOTAL: ${rupiah(total)}`,'','Metode pembayaran: QRIS','Bukti pembayaran: (akan saya lampirkan di chat ini)']; const message=encodeURIComponent(lines.join('\\n')); window.open('https://wa.me/6281234567890?text='+message,'_blank','noopener,noreferrer'); };

  const Header = () => <header className="topbar"><button className="brand-mark brand-button" onClick={goHome}><SparkleFour color="#fff" outline="#c18cf0" /><span>locusz<span className="brand-dot">.</span></span></button><div className="top-actions"><button className="admin-shortcut" onClick={goAdmin} title="Admin panel">⚙</button><button className="icon-btn cart-btn" aria-label="Keranjang" onClick={goCart}><CartIcon className="icon" />{totalQty > 0 && <b>{totalQty}</b>}</button><button className={`theme-toggle ${theme === 'dark' ? 'is-dark' : ''}`} role="switch" aria-checked={theme === 'dark'} aria-label="Toggle dark mode" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}><span className="theme-toggle-track"><span className="theme-toggle-thumb">{theme === 'dark' ? <MoonIcon /> : <SunIcon />}</span></span></button></div></header>;
  const Breadcrumb = ({ current }) => <div className="crumb"><button onClick={goHome}>Home</button><span>›</span><b>{current}</b></div>;
  const Summary = ({ compact = false }) => <aside className={`order-summary ${compact ? 'compact' : ''}`}><h2>Ringkasan pesanan <span>♡</span></h2><div className="summary-lines"><div><span>Subtotal ({totalQty} item)</span><b>{rupiah(subtotal)}</b></div><div><span>Pengiriman</span><b>{rupiah(shipping)}</b></div></div><div className="summary-total"><span>Total pembayaran</span><strong>{rupiah(total)}</strong></div>{!compact && <p className="summary-note">♡ Gratis ongkir untuk pembelian di atas Rp150.000</p>}</aside>;

  return <main className="app-shell">
    <div className="ambient ambient-one" aria-hidden="true" /><div className="ambient ambient-two" aria-hidden="true" />
    <Cloudscape />
    <Header />
    {page === 'home' && <>
      <section className="hero-section" aria-label="Promo utama">
        <div className="carousel-stage">
          {slides.length === 0 ? <div className="hero-empty">Belum ada banner. Tambahkan banner dari panel admin.</div> : slides.map((item, index) => {
            const position = index === slide ? 'active' : index === (slide + 1) % slides.length ? 'right' : 'left';
            return <article key={item.id || index} className={`hero-card ${item.tone || 'lavender'} ${position}`} aria-hidden={index !== slide}>
              <div className="hero-copy">
                <span className="eyebrow"><SparkleFour /> NEW SEASON · NEW FINDS</span>
                <h1>{(item.adminTitle || item.title || '').split('|').map((line, i) => <span key={i}>{i > 0 && <br />}{line}</span>)}</h1>
                <button className="hero-pill" onClick={scrollToProducts}>{item.caption}<HeartIcon className="tiny-heart" /></button>
              </div>
              <div className="hero-art"><BannerArt kind={item.art || 'bag'} /></div>
              <span className="hero-spark spark-a">✦</span><span className="hero-spark spark-b">✧</span>
            </article>;
          })}
          {slides.length > 1 && <>
            <button className="carousel-arrow prev" aria-label="Banner sebelumnya" onClick={() => goSlide(slide - 1)}><ChevronIcon /></button>
            <button className="carousel-arrow next" aria-label="Banner berikutnya" onClick={() => goSlide(slide + 1)}><ChevronIcon /></button>
          </>}
        </div>
        {slides.length > 1 && <div className="dots" role="tablist">{slides.map((_, n) => <button key={n} className={slide === n ? 'dot active' : 'dot'} onClick={() => goSlide(n)} aria-label={`Slide ${n + 1}`} />)}</div>}
      </section>
      <section className="promos">
        <article className="promo promo-pink"><GiftArt className="promo-art gift" /><SparkleFour className="promo-spark" color="#fff" outline="#fff" /><h2>Browse<br />Collection</h2><button className="promo-arrow" onClick={scrollToProducts} aria-label="Lihat koleksi"><ChevronIcon /></button></article>
        <article className="promo promo-cream"><CalendarArt className="promo-art calendar" /><span className="ribbon" /><StarFive className="promo-spark" color="#ffe7a1" outline="#f5c560" /><h2>Your<br />Schedule</h2><button className="promo-arrow" onClick={scrollToProducts} aria-label="Lihat jadwal"><ChevronIcon /></button></article>
      </section>
      <section className="catalog-section"><label className="search"><SparkleFour className="search-star" color="#ffde86" outline="#f6c25f" /><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search for products..." aria-label="Cari produk" /><SearchIcon className="search-icon" /></label><div className="toolbar"><div className="view-switch"><button className={view==='grid'?'view-btn selected':'view-btn'} onClick={()=>setView('grid')} aria-label="Tampilan kisi"><GridIcon /></button><button className={view==='list'?'view-btn selected':'view-btn'} onClick={()=>setView('list')} aria-label="Tampilan daftar"><ListIcon /></button></div><div className="available"><StarFive color="#ffd873" outline="#f3b74c" />{visibleProducts.length} produk tersedia</div></div><div className="title-row" id="catalog"><ShopArt className="shop-art" /><h2>Our Products</h2><span className="title-rays"><i/><i/><i/></span></div><section className={`products ${view}`}>{visibleProducts.map(p=><article className="product" key={p.id}><div className={`product-media product-media-${p.visual || 'bunny'}`}><ProductArt type={p.visual || 'bunny'} /><button className={liked.includes(p.id)?'heart liked':'heart'} onClick={()=>toggleLike(p.id)} aria-label={`Simpan ${p.name}`}><HeartIcon filled={liked.includes(p.id)}/></button></div><div className="product-info"><h3>{p.name}</h3><strong className="price">{rupiah(p.price)}</strong><button className="buy" onClick={()=>openProductOptions(p)}><CartIcon className="buy-cart"/>Tambah ke cart</button></div></article>)}{visibleProducts.length===0&&<p className="empty">Produk tidak ditemukan. Coba kata kunci lain.</p>}</section></section>
    </>}
    {page === 'cart' && <section className="flow-page"><Breadcrumb current="Cart"/><div className="page-heading"><span className="heading-kicker">YOUR LITTLE HAUL</span><h1>My Cart <span>♡</span></h1><p>Barang lucu pilihanmu, siap dibawa pulang.</p></div>{cartItems.length ? <div className="cart-layout"><section className="cart-list"><div className="cart-list-head"><b>Produk</b><span>{totalQty} item di keranjang</span></div>{cartItems.map(p=><article className="cart-item" key={p.id}><div className="cart-thumb"><ProductArt type={p.visual || 'bunny'} /></div><div className="cart-item-info"><h3>{p.name}</h3><small>{p.variant} · subscription</small><strong>{rupiah(p.price)}</strong><button className="remove-item" onClick={()=>changeQty(p.cartKey,-p.qty)}>Hapus</button></div><div className="qty-control"><button onClick={()=>changeQty(p.cartKey,-1)} aria-label="Kurangi">−</button><b>{p.qty}</b><button onClick={()=>changeQty(p.cartKey,1)} aria-label="Tambah">+</button></div><b className="line-total">{rupiah(p.price*p.qty)}</b></article>)}<button className="continue-shopping" onClick={goHome}>← Lanjut belanja</button></section><div className="cart-side"><Summary/><button className="primary-action" onClick={goCheckout}>Lanjut ke checkout <span>♡</span></button><p className="secure-note">✧ Checkout aman & nyaman</p></div></div>:<div className="empty-cart"><div className="empty-basket">♡</div><h2>Keranjangmu masih kosong</h2><p>Belum ada little things yang kamu pilih.</p><button className="primary-action" onClick={goHome}>Jelajahi produk <span>→</span></button></div>}</section>}
    {page === 'checkout' && <section className="flow-page"><Breadcrumb current="Pembayaran QRIS"/><div className="page-heading"><span className="heading-kicker">ALMOST YOURS ♡</span><h1>Payment <span>♡</span></h1><p>Scan QRIS, upload bukti pembayaran, lalu kirim pesanan ke WhatsApp.</p></div>
      <form className="payment-page-layout" onSubmit={sendOrderWhatsApp}>
        <section className="payment-main">
          <div className="qris-card"><div className="qris-card-top"><span className="qris-brand">♡ locusz.</span><span className="qris-badge">QRIS PAYMENT</span></div><div className="qris-instruction">Scan QR Code<br/>untuk membayar</div><div className="qris-placeholder"><div className="qris-fake-pattern" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><span>QRIS TOKO</span></div><strong className="qris-amount">{rupiah(total)}</strong><p className="qris-caption">Gunakan aplikasi mobile banking atau e-wallet yang mendukung QRIS.</p><div className="qris-decor-heart">♡</div></div>
          <div className="form-card proof-card"><div className="form-title"><span>01</span><div><h2>Upload bukti pembayaran</h2><p>Pastikan nominal dan status pembayaran terlihat.</p></div></div><label className="proof-upload" htmlFor="payment-proof">{proofFile ? <><img src={proofPreview} alt="Preview bukti pembayaran"/><span className="proof-ready">✓ Bukti pembayaran dipilih</span><small>{proofFile.name}</small></>:<><span className="upload-symbol">＋</span><b>Pilih foto / screenshot bukti bayar</b><small>PNG, JPG, JPEG</small></>}<input id="payment-proof" type="file" accept="image/png,image/jpeg,image/jpg" onChange={handleProofUpload} required={!proofFile} /></label>{proofFile && <button type="button" className="proof-remove" onClick={()=>{setProofFile(null);setProofPreview('')}}>Hapus file dan pilih ulang</button>}</div>
        </section>
        <aside className="payment-side"><div className="form-card checkout-review"><div className="form-title"><span>03</span><div><h2>Daftar pesanan</h2><p>{totalQty} item · {rupiah(total)}</p></div></div>{cartItems.map(p=><div className="review-item" key={p.id}><div className="review-art"><ProductArt type={p.visual || 'bunny'} /></div><div><b>{p.name}</b><small>{p.variant} · Qty {p.qty}</small></div><strong>{rupiah(p.price*p.qty)}</strong></div>)}<Summary compact/><button className="primary-action submit-order" type="submit" disabled={!proofFile}>Kirim pesanan via WhatsApp <span>↗</span></button><p className="secure-note">{proofFile?'Bukti terlampir secara manual setelah WhatsApp terbuka.':'Upload bukti bayar terlebih dahulu untuk melanjutkan.'}</p></div><button type="button" className="back-cart" onClick={goCart}>← Kembali ke keranjang</button></aside>
      </form></section>}
    {page==='admin' && <section className="admin-page flow-page"><div className="admin-top"><div><span className="heading-kicker">LOCUSZ CONTROL CENTER</span><h1>Admin <span>♡</span></h1><p>Kelola banner carousel dan pricelist subscription.</p></div><button className="admin-exit" onClick={goHome}>← Kembali ke toko</button></div><div className="admin-tabs"><button className={adminTab==='products'?'active':''} onClick={()=>setAdminTab('products')}>Katalog pricelist ({products.length})</button><button className={adminTab==='slides'?'active':''} onClick={()=>setAdminTab('slides')}>Carousel ({slides.length})</button></div>
{adminTab === 'products' && <div className="admin-content">
        <div className="admin-list">
          <div className="admin-list-head"><h2>Produk subscription</h2><button className="admin-add" onClick={() => setEditingProduct({ id: Date.now(), name: 'Produk baru', price: 0, visual: 'bunny', variants: [{ label: '1 bulan', price: 0 }] })}>＋ Tambah produk</button></div>
          {products.length === 0 && <p className="empty">Belum ada produk. Tambahkan produk pertama untuk mengisi katalog.</p>}
          {products.map((p) => <article className="admin-product-row" key={p.id}>
            <div className="admin-art-thumb"><ProductArt type={p.visual || 'bunny'} /></div>
            <div><b>{p.name}</b><small>{p.variants?.length || 1} paket · mulai {rupiah(p.variants?.[0]?.price || p.price)}</small></div>
            <button onClick={() => setEditingProduct({ ...p, variants: [...(p.variants || [{ label: '1 bulan', price: p.price }])] })}>Edit</button>
            <button className="admin-delete" onClick={() => setProducts((old) => old.filter((x) => x.id !== p.id))}>Hapus</button>
          </article>)}
        </div>
        {editingProduct && <div className="admin-editor">
          <div className="admin-list-head"><h2>Edit pricelist</h2><button type="button" onClick={() => setEditingProduct(null)}>×</button></div>
          <label>Nama produk<input value={editingProduct.name} onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })} /></label>
          <label>Ilustrasi produk<select value={editingProduct.visual || 'bunny'} onChange={(e) => setEditingProduct({ ...editingProduct, visual: e.target.value })}>
            <option value="bunny">Bunny plush</option><option value="tumbler">Pastel tumbler</option><option value="cushion">Cat cushion</option><option value="gift">Gift box</option><option value="star">Star charm</option><option value="moon">Moon charm</option><option value="heart">Heart charm</option>
          </select></label>
          <div className="admin-art-preview"><ProductArt type={editingProduct.visual || 'bunny'} /><span>Preview ilustrasi</span></div>
          <b>Paket / durasi</b>
          <button type="button" className="admin-add" onClick={() => setEditingProduct({ ...editingProduct, variants: [...(editingProduct.variants || []), { label: 'Paket baru', price: 0 }] })}>＋ Paket</button>
          {(editingProduct.variants || []).map((v, i) => <div className="variant-edit-row" key={i}>
            <input aria-label="Nama paket" value={v.label} onChange={(e) => setEditingProduct({ ...editingProduct, variants: editingProduct.variants.map((x, j) => j === i ? { ...x, label: e.target.value } : x) })} />
            <input aria-label="Harga paket" type="number" min="0" value={v.price} onChange={(e) => setEditingProduct({ ...editingProduct, variants: editingProduct.variants.map((x, j) => j === i ? { ...x, price: Number(e.target.value) } : x) })} />
            <button type="button" onClick={() => setEditingProduct({ ...editingProduct, variants: editingProduct.variants.filter((_, j) => j !== i) })}>×</button>
          </div>)}
          <label>Harga dasar<input type="number" min="0" value={editingProduct.price} onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })} /></label>
          <button className="primary-action" onClick={() => { setProducts((old) => old.some((p) => p.id === editingProduct.id) ? old.map((p) => p.id === editingProduct.id ? editingProduct : p) : [...old, editingProduct]); setEditingProduct(null); setToast('Pricelist tersimpan'); }}>Simpan produk</button>
        </div>}
      </div>}
      {adminTab === 'slides' && <div className="admin-content">
        <div className="admin-list">
          <div className="admin-list-head"><h2>Banner carousel</h2><button className="admin-add" onClick={() => { const next = { id: Date.now(), title: 'Your next favorite', adminTitle: 'Your next favorite', caption: 'Find something lovely today', tone: 'lavender', art: 'bag' }; setSlides((old) => [...old, next]); setEditingSlide(slides.length); setSlide(slides.length); }}>＋ Tambah banner</button></div>
          {slides.length === 0 && <p className="empty">Belum ada banner. Buat banner baru untuk mengisi carousel.</p>}
          {slides.map((sl, i) => <article className="admin-slide-row" key={sl.id || i}>
            <div className="admin-slide-art"><BannerArt kind={sl.art || 'bag'} /></div>
            <div className="admin-slide-copy"><b>{sl.adminTitle || sl.title || `Banner ${i + 1}`}</b><small>{sl.caption}</small><small>{sl.tone} · {sl.art}</small></div>
            <div className="admin-slide-actions">
              <button type="button" aria-label="Geser banner ke atas" title="Geser ke atas" disabled={i === 0} onClick={() => { setSlides((old) => { const next = [...old]; [next[i - 1], next[i]] = [next[i], next[i - 1]]; return next; }); setEditingSlide(i - 1); setSlide(i - 1); }}>↑</button>
              <button type="button" aria-label="Geser banner ke bawah" title="Geser ke bawah" disabled={i === slides.length - 1} onClick={() => { setSlides((old) => { const next = [...old]; [next[i + 1], next[i]] = [next[i], next[i + 1]]; return next; }); setEditingSlide(i + 1); setSlide(i + 1); }}>↓</button>
              <button type="button" onClick={() => setEditingSlide(i)}>Edit</button>
              <button type="button" className="admin-delete" onClick={() => { const last = Math.max(0, slides.length - 2); setSlides((old) => old.filter((_, j) => j !== i)); setEditingSlide((current) => Math.min(current > i ? current - 1 : current, last)); setSlide((current) => Math.min(current > i ? current - 1 : current, last)); }}>Hapus</button>
            </div>
          </article>)}
        </div>
        {slides[editingSlide] ? <div className="admin-editor">
          <div className="admin-list-head"><h2>Atur banner</h2><span className="editor-count">{editingSlide + 1} / {slides.length}</span></div>
          <label>Judul banner<input value={slides[editingSlide].adminTitle ?? slides[editingSlide].title ?? ''} onChange={(e) => setSlides((old) => old.map((x, i) => i === editingSlide ? { ...x, adminTitle: e.target.value } : x))} placeholder="Discover | the Best Deals!" /></label>
          <label>Caption<input value={slides[editingSlide].caption || ''} onChange={(e) => setSlides((old) => old.map((x, i) => i === editingSlide ? { ...x, caption: e.target.value } : x))} /></label>
          <label>Warna banner<select value={slides[editingSlide].tone || 'lavender'} onChange={(e) => setSlides((old) => old.map((x, i) => i === editingSlide ? { ...x, tone: e.target.value } : x))}>
            <option value="lavender">Lavender</option><option value="pink">Pink</option><option value="cream">Cream</option>
          </select></label>
          <label>Ilustrasi banner<select value={slides[editingSlide].art || 'bag'} onChange={(e) => setSlides((old) => old.map((x, i) => i === editingSlide ? { ...x, art: e.target.value } : x))}>
            <option value="bag">Shopping bag</option><option value="gift">Gift box</option><option value="calendar">Calendar</option>
          </select></label>
          <div className="admin-banner-preview"><BannerArt kind={slides[editingSlide].art || 'bag'} /><span>Preview banner</span></div>
          <button className="primary-action" onClick={() => setToast('Banner tersimpan')}>Simpan banner</button>
        </div> : <div className="admin-editor admin-editor-empty"><h2>Belum ada banner</h2><p>Tambahkan banner untuk mulai mengatur carousel.</p></div>}
      </div>}</section>}
    {optionProduct && <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOptionProduct(null)}}><section className="option-modal" role="dialog" aria-modal="true" aria-labelledby="option-title"><button className="modal-close" onClick={()=>setOptionProduct(null)} aria-label="Tutup">×</button><div className="option-product-head"><div className="option-product-art"><ProductArt type={optionProduct.visual || 'bunny'} /></div><div><span className="heading-kicker">PILIH PAKET</span><h2 id="option-title">{optionProduct.name}</h2><p>Pilih durasi subscription yang kamu inginkan.</p></div></div><div className="variant-list">{(optionProduct.variants||[{label:'1 bulan',price:optionProduct.price}]).map(v=><button type="button" className={selectedVariant===v.label?'variant-option selected':'variant-option'} key={v.label} onClick={()=>setSelectedVariant(v.label)}><span className="variant-radio"/><span className="variant-label"><b>{v.label}</b><small>{v.description||'Akses premium'}</small></span><strong>{rupiah(v.price)}</strong></button>)}</div><div className="modal-bottom"><div><small>Total per item</small><b>{rupiah(optionProduct.variants?.find(v=>v.label===selectedVariant)?.price||optionProduct.price)}</b></div><button className="primary-action" onClick={addSelectedToCart}>Tambah ke cart <span>♡</span></button></div></section></div>}
    <div className={toast?'toast show':'toast'} role="status" aria-live="polite">{toast}</div>
  </main>;
}
