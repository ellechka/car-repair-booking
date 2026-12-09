import {useState} from 'react';
import {Link, Navigate, useLocation} from 'react-router';
import {useCart} from '../../CartContext';
import {useHolidays, useSlots, useClosedDays} from '../../hooks/apiHooks';
import {DayPicker} from 'react-day-picker';
import formatPrice from '../../utils/formatPrice';
import 'react-day-picker/style.css';
import './Booking.css';

// 'YYYY-MM-DD' in local time — don't use toISOString(), it converts to UTC and can shift the day
const formatDate = (d) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// 8 → '08:00'
const formatHour = (h) => `${String(h).padStart(2, '0')}:00`;

// 'YYYY-MM-DD' → Date at local midnight
const toDate = (s) => {
  const [year, month, day] = s.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const Booking = () => {
  const {items, addItems} = useCart();
  // The service chosen on the Services page (passed via router state)
  const service = useLocation().state?.service;

  const [carModel, setCarModel] = useState('');
  const [carPlate, setCarPlate] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const [month, setMonth] = useState(new Date());
  const [time, setTime] = useState('');
  // Today stays selectable; /slots decides which times are still bookable (2-hour rule)
  const [firstBookableDay] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  // All hooks must run before the early return below
  const holidays = useHolidays(month.getFullYear());
  const closedDays = useClosedDays();
  const {slots, closedReason} = useSlots(date, service?.id);

  // No service chosen (e.g. page refreshed or opened directly)
  if (!service) return <Navigate to="/services" replace />;

  const lastBookableDay = new Date(firstBookableDay);
  lastBookableDay.setMonth(lastBookableDay.getMonth() + 12); // limit to 12 months in the future

  // Disable past days, Sundays and public holidays and closed days)
  const disabledDays = [
    {before: firstBookableDay}, // past days are disabled
    {dayOfWeek: [0]}, // Sundays
    ...holidays.map((h) => toDate(h.date)), // public holidays
    ...closedDays.map((d) => toDate(d.date)), // closed days set by the admin
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    addItems([
      {
        id: crypto.randomUUID(),
        serviceId: service.id,
        serviceName: service.name,
        priceCents: service.price_cents,
        carModel: carModel.trim(),
        carPlate: carPlate.trim().toUpperCase(),
        date,
        time,
        notes: notes.trim(),
      },
    ]);
    setMessage(
      `${service.name} added to cart (${items.length + 1} items in cart)`
    );

    // Keep car and date so the user can quickly add more for the same car.
    setNotes('');
    setTime('');
  };

  return (
    <main className="booking-page">
      <Link className="booking-back-link" to="/services">
        <span aria-hidden="true">←</span> Back to services
      </Link>
      <header className="booking-intro">
        <h1>Booking</h1>
        <p>
          Choose the service your car needs, enter your vehicle details, and
          select an available date and time for your appointment.
        </p>
      </header>

      <form className="booking-form" onSubmit={handleSubmit}>
        <div className="booking-service-summary">
          <h2>Selected service: {service.name}</h2>
          <p>Duration: {service.duration_minutes} min</p>
          <p>Price: {formatPrice(service.price_cents)}</p>
        </div>

        <label className="booking-field">
          Car model
          <input
            type="text"
            value={carModel}
            onChange={(e) => setCarModel(e.target.value)}
            placeholder="e.g. Toyota Corolla"
            required
          />
        </label>

        <label className="booking-field">
          Plate number
          <input
            type="text"
            value={carPlate}
            onChange={(e) => setCarPlate(e.target.value.toUpperCase())}
            placeholder="e.g. ABC-123"
            pattern="(?=.*[A-Z])(?=.*[0-9])[A-Z0-9]+((-| )[A-Z0-9]+)?"
            maxLength={10}
            title="Letters and numbers, e.g. ABC-123 or ABC 123"
            required
          />
        </label>

        <div className="booking-field">
          Date
          <DayPicker
            animate
            mode="single"
            selected={date ? toDate(date) : undefined}
            onSelect={(d) => {
              setDate(d ? formatDate(d) : '');
              setTime('');
            }}
            disabled={disabledDays}
            month={month}
            onMonthChange={setMonth}
            weekStartsOn={1}
            startMonth={firstBookableDay}
            endMonth={lastBookableDay}
          />
          <button
            type="button"
            className="today-button"
            onClick={() => setMonth(new Date())}
          >
            Current month
          </button>
        </div>

        {date && (
          <div className="booking-field" key={date}>
            Time
            {closedReason && <p className="booking-error">{closedReason}</p>}
            {!closedReason && slots.length === 0 && (
              <p className="booking-error">No free times on this day</p>
            )}
            <div className="slot-buttons">
              {slots.map((h,i) => {
                const label = formatHour(h);
                return (
                  <button
                    key={h}
                    type="button"
                    className="slot-button"
                    style={{'--i': i }}
                    aria-pressed={time === label}
                    onClick={() => setTime(label)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <label className="booking-field">
          Additional information
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={6}
            placeholder="Anything we should know?"
          />
        </label>

        <button
          className="booking-submit-button"
          type="submit"
          disabled={date === '' || time === ''}
        >
          Add to cart
        </button>

        {message && (
          <div className="booking-added">
            <p className="booking-message">{message}</p>
            <div className="booking-added-links">
              <Link to="/services">
                <span aria-hidden="true">←</span> Back to services
              </Link>
              <Link to="/cart">
                Go to cart <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        )}
      </form>
    </main>
  );
};

export default Booking;
