import {useState} from 'react';
import {Link} from 'react-router';
import {useCart} from '../CartContext';
import {useAuth} from '../AuthContext';
import {useBooking} from '../hooks/apiHooks';
import formatPrice from '../utils/formatPrice';
import './Login.css';
import './Cart.css';

const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// same rules as the backend
const validateGuest = (guest) => {
  const errors = {};
  if (!guest.name.trim()) errors.name = 'Please enter your name';
  if (!guest.email.trim()) errors.email = 'Please enter your email';
  else if (!regexEmail.test(guest.email))
    errors.email = 'Please enter a correct email';
  const phone = guest.phone.trim();
  if (!phone) errors.phone = 'Please enter your phone';
  else if (phone.length < 7 || phone.length > 20)
    errors.phone = 'Phone should contain 7-20 symbols';
  return errors;
};

const Cart = () => {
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
    setErrors((current) => ({...current, [name]: validateGuest(next)[name]}));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = isAuthenticated ? {} : validateGuest(guest);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setError('');
    setSubmitting(true);
    try {
      const result = await postBooking({
        ...(!isAuthenticated && {guest}),
        items: items.map((item) => ({
          service_id: item.serviceId,
          vehicle_description: `${item.carModel} (${item.carPlate})`,
          booking_time: `${item.date} ${item.time}:00`,
          customer_notes: item.notes,
        })),
      });
      clearCart();
      setMessage(`Booking #${result.bookingId} confirmed!`);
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
          <h1>Shopping cart</h1>
          <p>Check your selected services before proceeding to checkout.</p>
        </header>
        <p className="booking-message">{message}</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="cart-page">
        <header className="cart-intro">
          <h1>Shopping cart</h1>
          <p>Check your selected services before proceeding to checkout.</p>
        </header>
        <p>Your cart is empty.</p>
      </main>
    );
  }
  return (
    <main className="cart-page">
      <header className="cart-intro">
        <h1>Shopping cart</h1>
        <p>Check your selected services before proceeding to checkout.</p>
      </header>

      <div className="cart-layout">
        <section className="cart-checkout" aria-labelledby="cart-checkout-title">
          <h2 id="cart-checkout-title">Checkout</h2>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id} className="cart-item">
                <div className="cart-item-details">
                  <strong>{item.serviceName}</strong>
                  <p>Vehicle: {item.carModel} {item.carPlate}</p>
                  <p>Date: {item.date}</p>
                    <p>Time: {item.time}</p>
                  {item.notes && <p>Additional information: {item.notes}</p>}
                </div>
                <div className="cart-item-price">
                  <span>{formatPrice(item.priceCents)}</span>
                  <button type="button" onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="cart-sidebar" aria-label="Order summary and checkout">
          <section className="cart-summary" aria-label="Order summary">
            <h2>Services: {items.length}</h2>
            <p>Sum: {formatPrice(total)}</p>
          </section>

          {!isAuthenticated && (
            <section className="cart-account-promo">
              <h2>Don’t have an account yet? It’s a great time to create one!</h2>
              <Link to="/login">Create account</Link>
              <p>You can also book services without registration.</p>
            </section>
          )}

          {error && <p className="booking-error" role="alert">{error}</p>}

          <form className="cart-guest-form" onSubmit={handleSubmit} noValidate>
            {!isAuthenticated && (
              <>
                <div className="form-field">
                  <label htmlFor="name">Name</label>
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
                  <label htmlFor="email">Email</label>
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
                  <label htmlFor="phone">Phone</label>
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
              {submitting ? 'Submitting...' : 'Confirm booking'}
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
};

export default Cart;
