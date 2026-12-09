import {useState} from 'react';
import {Link} from 'react-router';
import {useCart} from '../CartContext';
import {useAuth} from '../AuthContext';
import {useBooking} from '../hooks/apiHooks';
import formatPrice from '../utils/formatPrice';
import {useTranslation} from 'react-i18next';
import './Login.css';
import './Cart.css';

const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const parseLocalDate = (date) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
};

// same rules as the backend
const validateGuest = (guest, t) => {
  const errors = {};
  if (!guest.name.trim()) errors.name = t('cart.validation-name');
  if (!guest.email.trim()) errors.email = t('cart.validation-email');
  else if (!regexEmail.test(guest.email))
    errors.email = t('cart.validation-email-invalid');
  const phone = guest.phone.trim();
  if (!phone) errors.phone = t('cart.validation-phone');
  else if (phone.length < 7 || phone.length > 20)
    errors.phone = t('cart.validation-phone-length');
  return errors;
};

const Cart = () => {
  const {t, i18n} = useTranslation();
  const {items, removeItem, clearCart} = useCart();
  const {postBooking} = useBooking();
  const [guest, setGuest] = useState({name: '', email: '', phone: ''});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const {isAuthenticated} = useAuth();

  // display only, the backend sets the real prices
  const total = items.reduce((sum, item) => sum + item.priceCents, 0);

  const handleChange = (e) => {
    const {name, value} = e.target;
    const next = {...guest, [name]: value};
    setGuest(next);
    setErrors((current) => ({...current, [name]: validateGuest(next, t)[name]}));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = isAuthenticated ? {} : validateGuest(guest, t);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setError('');
    setSubmitting(true);
    try {
      const result = await postBooking({
        ...(!isAuthenticated && {guest}),
        items: items.map((item) => ({
          service_id: item.serviceId,
          // Send the saved ID or the existing free-text vehicle details.
          ...(item.vehicleId
            ? {vehicle_id: item.vehicleId}
            : {vehicle_description: `${item.carModel} (${item.carPlate})`}),
          booking_time: `${item.date} ${item.time}:00`,
          customer_notes: item.notes,
        })),
      });
      clearCart();
      setMessage(t('cart.booking-confirmed', {bookingId: result.bookingId}));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // after a successful booking, show only the confirmation
  if (message) {
    return (
      <main className="cart-page">
        <header className="cart-intro">
          <h1>{t('cart.title')}</h1>
          <p>{t('cart.description')}</p>
        </header>
        <p className="booking-message">{message}</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="cart-page">
        <header className="cart-intro">
          <h1>{t('cart.title')}</h1>
          <p>{t('cart.description')}</p>
        </header>
        <p>{t('cart.empty')}</p>
      </main>
    );
  }
  return (
    <main className="cart-page">
      <header className="cart-intro">
        <h1>{t('cart.title')}</h1>
        <p>{t('cart.description')}</p>
      </header>

      <div className="cart-layout">
        <section className="cart-checkout" aria-labelledby="cart-checkout-title">
          <h2 id="cart-checkout-title">{t('cart.checkout')}</h2>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id} className="cart-item">
                <div className="cart-item-details">
                  <strong>{item.serviceName}</strong>
                  <p>{t('cart.vehicle')}: {item.carModel} {item.carPlate}</p>
                  <p>{t('cart.date')}: {new Intl.DateTimeFormat(i18n.language).format(parseLocalDate(item.date))}</p>
                  <p>{t('cart.time')}: {item.time}</p>
                  {item.notes && <p>{t('cart.additional-information')}: {item.notes}</p>}
                </div>
                <div className="cart-item-price">
                  <span>{formatPrice(item.priceCents)}</span>
                  <button type="button" onClick={() => removeItem(item.id)}>
                    {t('cart.remove')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="cart-sidebar" aria-label={t('cart.summary-and-checkout')}>
          <section className="cart-summary" aria-label={t('cart.summary')}>
            <h2>{t('cart.services-count', {count: items.length})}</h2>
            <p>{t('cart.total')}: {formatPrice(total)}</p>
          </section>

          {!isAuthenticated && (
            <section className="cart-account-promo">
              <h2>{t('cart.account-promo-title')}</h2>
              <Link to="/login">{t('guest-page.account-callout-section-register-btn')}</Link>
              <p>{t('cart.account-promo-description')}</p>
            </section>
          )}

          {error && <p className="booking-error" role="alert">{error}</p>}

          <form className="cart-guest-form" onSubmit={handleSubmit} noValidate>
            {!isAuthenticated && (
              <>
                <div className="form-field">
                  <label htmlFor="name">{t('cart.name')}</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={guest.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
                <div className="form-field">
                  <label htmlFor="email">{t('cart.email')}</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={guest.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
                <div className="form-field">
                  <label htmlFor="phone">{t('cart.phone')}</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={guest.phone}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.phone)}
                  />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
              </>
            )}
            <button type="submit" disabled={submitting}>
              {submitting ? t('cart.submitting') : t('cart.confirm-booking')}
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
};

export default Cart;
