import {useEffect, useState} from 'react';
import {useCart} from '../CartContext';
import {useAuth} from '../AuthContext';
import {useBooking, useUser} from '../hooks/apiHooks';
import './Login.css';

const formatPrice = (cents) => `${(cents / 100).toFixed(2)} €`;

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
  const {getUserByToken} = useUser();

  // display only, the backend sets the real prices
  const total = items.reduce((sum, item) => sum + item.priceCents, 0);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!isAuthenticated || !token) return;

    getUserByToken(token)
      .then((user) => {
        setGuest(
          (
            current // add user info to guest form, but don't overwrite any fields the user has already filled in
          ) => ({
            name: current.name || user.name,
            email: current.email || user.email,
            phone: current.phone || user.phone || '',
          })
        );
      })
      .catch(() => {
        // token invalid or expired, ignore and let the user fill in the guest info
      });
  }, [isAuthenticated, getUserByToken]);

  const handleChange = (e) => {
    const {name, value} = e.target;
    const next = {...guest, [name]: value};
    setGuest(next);
    setErrors((current) => ({...current, [name]: validateGuest(next)[name]}));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateGuest(guest);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setError('');
    setSubmitting(true);
    try {
      const result = await postBooking({
        guest,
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
      <main className="booking-page">
        <h1>Cart</h1>
        <p className="booking-message">{message}</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="booking-page">
        <h1>Cart</h1>
        <p>Your cart is empty.</p>
      </main>
    );
  }
  return (
    <main className="booking-page">
      <h1>Cart</h1>

      {error && <p className="booking-error">{error}</p>}

      <ul className="cart-list">
        {items.map((item) => (
          <li key={item.id} className="cart-item">
            <div>
              <strong>{item.serviceName}</strong>
              <p>
                {item.carModel} ({item.carPlate}) · {item.date} {item.time}
              </p>
              {item.notes && <p>{item.notes}</p>}
            </div>
            <span>{formatPrice(item.priceCents)}</span>
            <button type="button" onClick={() => removeItem(item.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>

      <p className="cart-total">
        Total: <strong>{formatPrice(total)}</strong>
      </p>
      <form className="booking-form" onSubmit={handleSubmit} noValidate>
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
        <button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Confirm Booking'}
        </button>
      </form>
    </main>
  );
};

export default Cart;
