import {useState} from 'react';
import {useCart} from '../../CartContext';
import {useServices, useHolidays, useSlots} from '../../hooks/apiHooks';
import {DayPicker} from 'react-day-picker';
import 'react-day-picker/style.css';
import './Booking.css';

export const formatPrice = (cents) => `${(cents / 100).toFixed(2)} €`; //lint is giving error on this, needs looking into.

// 'YYYY-MM-DD' in local time — don't use toISOString(), it converts to UTC and can shift the day
const formatDate = (d) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const formatHour = (h) => `${String(h).padStart(2, '0')}:00`;

const CUTOFF_HOUR = 16; // same-day bookings not allowed after this hour (local time)

// 'YYYY-MM-DD' → Date at local midnight
const toDate = (s) => {
  const [year, month, day] = s.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const Booking = () => {
  const {items, addItems} = useCart();
  const {services, error} = useServices();

  const [serviceId, setServiceId] = useState('');
  const [carModel, setCarModel] = useState('');
  const [carPlate, setCarPlate] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const [month, setMonth] = useState(new Date());
  const [time, setTime] = useState('');
  const {slots, closedReason} = useSlots(date, serviceId);

  const holidays = useHolidays(month.getFullYear());

  const [firstBookableDay] = useState(() => {
    const d = new Date();
    if (d.getHours() >= CUTOFF_HOUR) d.setDate(d.getDate() + 1);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const lastBookableDay = new Date(firstBookableDay);
  lastBookableDay.setMonth(lastBookableDay.getMonth() + 12); // limit to 12 months in the future

  // Disable past days, Sundays and public holidays

  const disabledDays = [
    {before: firstBookableDay}, // past days
    {dayOfWeek: [0]}, // Sundays
    ...holidays.map((h) => toDate(h.date)), // public holidays
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    const service = services.find((s) => s.id === Number(serviceId));
    if (!service) return;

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
    setServiceId('');
    setNotes('');
    setTime('');
  };

  return (
    <main className="booking-page">
      <h1>Booking</h1>
      {error && <p className="booking-error">{error}</p>}

      <form className="booking-form" onSubmit={handleSubmit}>
        <label className="booking-field">
          Service
          <select
            value={serviceId}
            onChange={(e) => {
              setServiceId(e.target.value);
              setTime('');
            }}
            required
          >
            <option value="" disabled>
              Select a service
            </option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {formatPrice(s.price_cents)} · {s.duration_minutes}{' '}
                min
              </option>
            ))}
          </select>
        </label>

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
            onChange={(e) => setCarPlate(e.target.value)}
            placeholder="e.g. ABC-123"
            required
          />
        </label>

        <div className="booking-field">
          Date
          <DayPicker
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
            Today
          </button>
        </div>
        {date && serviceId && (
        <div className="booking-field">
          Time
          {closedReason && (
            <p className="booking-closed-reason">{closedReason}</p>
          )}
          {!closedReason && slots.length === 0 && date && serviceId && (
            <p className="booking-no-slots">No available slots</p>
          )}
          <div className="booking-slots">
            {slots.map((h) => {
              const label = formatHour(h);
              return (
                <button
                  key={h}
                  type="button"
                  className="slot-button"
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
            rows={4}
            placeholder="Anything we should know?"
          />
        </label>

        <button
          type="submit"
          disabled={serviceId === '' || date === '' || time === ''}
        >
          Add to cart
        </button>

        {message && <p className="booking-message">{message}</p>}
      </form>
    </main>
  );
};

export default Booking;
