import { useEffect, useState } from 'react';
import { HeartIcon, PlusIcon, CloseIcon, StarFive } from './icons';
import { prepareTestimonialPhoto } from './lib/photo.js';

const goToStore = () => {
  window.location.hash = '';
  window.location.href = `${window.location.origin}${window.location.pathname}`;
};

export default function TestimonialReviewPage({ token }) {
  const [pageState, setPageState] = useState(() => (token
    ? { status: 'loading', message: '', label: '' }
    : { status: 'invalid', message: 'Link testimoni tidak valid.', label: '' }));
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [photoData, setPhotoData] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    fetch(`/api/testimonial-invite?token=${encodeURIComponent(token)}`, { cache: 'no-store' })
      .then(async (response) => ({ ok: response.ok, result: await response.json().catch(() => ({})) }))
      .then(({ ok, result }) => {
        if (!active) return;
        if (ok && result?.valid) {
          setPageState({ status: 'form', message: '', label: result.label || '' });
        } else {
          setPageState({ status: 'invalid', message: result?.message || 'Link testimoni tidak valid.', label: '' });
        }
      })
      .catch(() => {
        if (!active) return;
        setPageState({ status: 'invalid', message: 'Link belum dapat diperiksa. Periksa koneksi lalu muat ulang halaman.', label: '' });
      });
    return () => { active = false; };
  }, [token]);

  const handlePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    setPhotoBusy(true);
    try {
      setPhotoData(await prepareTestimonialPhoto(file));
    } catch (photoError) {
      setError(photoError.message || 'Foto gagal diproses.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();
    setError('');
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    if (!cleanName) return setError('Nama wajib diisi.');
    if (!rating) return setError('Pilih rating bintang terlebih dahulu.');
    if (!cleanMessage) return setError('Isi testimoni wajib diisi.');
    if (cleanName.length > 80 || cleanMessage.length > 300) return setError('Periksa kembali panjang nama atau isi testimoni.');
    setSubmitting(true);
    try {
      const response = await fetch('/api/testimonial-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, name: cleanName, message: cleanMessage, rating, ...(photoData ? { photoData } : {}) }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result?.valid === false) {
          setPageState({ status: 'invalid', message: result.message || 'Link testimoni tidak valid.', label: '' });
          return;
        }
        throw new Error(result?.message || 'Testimoni belum dapat dikirim.');
      }
      setPageState({ status: 'success', message: '', label: '' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (submitError) {
      setError(submitError.message || 'Testimoni belum dapat dikirim.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="review-page">
      <div className="review-shell">
        <div className="review-brand">Locusz<span className="review-brand-dot">.</span></div>

        {pageState.status === 'loading' && (
          <section className="review-card review-status">
            <span className="review-spinner" aria-hidden="true" />
            <p>Memeriksa link testimoni...</p>
          </section>
        )}

        {pageState.status === 'invalid' && (
          <section className="review-card review-status">
            <span className="review-status-icon"><CloseIcon className="review-status-glyph" /></span>
            <h1>Link tidak dapat digunakan</h1>
            <p>{pageState.message}</p>
            <p className="review-status-help">Minta link testimoni baru kepada admin Locusz melalui WhatsApp.</p>
            <button type="button" className="review-primary" onClick={goToStore}>Kembali ke toko</button>
          </section>
        )}

        {pageState.status === 'success' && (
          <section className="review-card review-status">
            <span className="review-status-icon is-success"><HeartIcon className="review-status-glyph" /></span>
            <h1>Terima kasih!</h1>
            <p>Testimoni kamu sudah terkirim dan akan ditinjau admin sebelum tampil di halaman testimoni Locusz.</p>
            <button type="button" className="review-primary" onClick={goToStore}>Kunjungi toko</button>
          </section>
        )}

        {pageState.status === 'form' && (
          <section className="review-card">
            <span className="review-kicker">CUSTOMER STORY</span>
            <h1>Bagikan pengalamanmu</h1>
            <p className="review-intro">
              {pageState.label ? `Hai ${pageState.label}, terima kasih sudah berbelanja di Locusz. ` : 'Terima kasih sudah berbelanja di Locusz. '}
              Ceritakan pengalamanmu lewat form ini. Testimoni akan tampil setelah ditinjau admin.
            </p>
            <form className="review-form" onSubmit={submitReview}>
              <label className="review-field">
                <span>Nama yang ditampilkan</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={80}
                  placeholder="Contoh: Nabila"
                  autoComplete="name"
                  required
                />
              </label>

              <div className="review-field">
                <span>Rating</span>
                <div className="review-stars" role="radiogroup" aria-label="Rating testimoni">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      type="button"
                      key={value}
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value} bintang`}
                      className={value <= rating ? 'review-star is-active' : 'review-star'}
                      onClick={() => setRating(value)}
                    >
                      <StarFive color={value <= rating ? '#e5a04d' : '#f0e6ee'} outline={value <= rating ? '#d28c36' : '#d8c8d5'} />
                    </button>
                  ))}
                </div>
              </div>

              <label className="review-field">
                <span>Isi testimoni</span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={5}
                  maxLength={300}
                  placeholder="Ceritakan pengalamanmu berbelanja di Locusz..."
                  required
                />
                <small>{message.length}/300 karakter</small>
              </label>

              <div className="review-field">
                <span>Foto <small className="review-optional">opsional</small></span>
                {photoData && <img className="review-photo-preview" src={photoData} alt="Preview foto testimoni" />}
                <label className="review-photo-control" htmlFor="review-photo">
                  <span className="review-photo-plus"><PlusIcon className="review-photo-plus-icon" /></span>
                  <span className="review-photo-copy">
                    <b>{photoBusy ? 'Memproses foto...' : photoData ? 'Ganti foto' : 'Tambahkan foto'}</b>
                    <small>JPG, PNG, WEBP · Maks. 5 MB</small>
                  </span>
                  <input id="review-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} disabled={photoBusy} />
                </label>
                {photoData && <button type="button" className="review-photo-remove" onClick={() => setPhotoData('')}>Hapus foto</button>}
              </div>

              {error && <p className="review-error" role="alert">{error}</p>}

              <button type="submit" className="review-primary" disabled={submitting || photoBusy}>
                {submitting ? 'Mengirim testimoni...' : 'Kirim testimoni'}
              </button>
            </form>
          </section>
        )}

        <p className="review-footnote">Halaman ini khusus pengisian testimoni. Data akun toko tidak ditampilkan.</p>
      </div>
    </div>
  );
}
