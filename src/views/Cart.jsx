import {useEffect, useState} from 'react';
import {useCart} from '../CartContext';
import {useAuth} from '../AuthContext';
import {useBooking, useUser} from '../hooks/apiHooks';

const formatPrice = (cents) => `${(cents / 100).toFixed(2)} €`;

const Cart = () => {
  const {items, removeItem, clearCart} = useCart();
  const {postBooking} = useBooking();
  const [guest, setGuest] = useState({name: '', email: '', phone: ''});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      <form className="booking-form" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            value={guest.name}
            onChange={(e) => setGuest({...guest, name: e.target.value})}
            required
          />
        </div>
        <div>
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={guest.email}
            onChange={(e) => setGuest({...guest, email: e.target.value})}
            required
          />
        </div>
        <div>
          <label htmlFor="phone">Phone</label>
          <input
            type="tel"
            id="phone"
            value={guest.phone}
            onChange={(e) => setGuest({...guest, phone: e.target.value})}
            required
          />
        </div>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Confirm Booking'}
        </button>
      </form>
    </main>
  );
};

export default Cart;
