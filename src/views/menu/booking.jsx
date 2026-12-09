import {useEffect, useState} from 'react';
import {Link, Navigate, useLocation} from 'react-router';
import {useCart} from '../../CartContext';
import {useHolidays, useSlots, useClosedDays, useVehicles} from '../../hooks/apiHooks';
import {DayPicker} from 'react-day-picker';
import formatPrice from '../../utils/formatPrice';
import {useAuth} from '../../AuthContext';
import { useTranslation } from "react-i18next";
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
    const {t, i18n} = useTranslation();
  const {isAuthenticated, userRole} = useAuth();
  const {getVehiclesByUserToken} = useVehicles();
  const {items, addItems} = useCart();
  const canUseSavedVehicles = isAuthenticated && userRole === 'customer';
  // The service chosen on the Services page (passed via router state)
  const service = useLocation().state?.service;

  const [carModel, setCarModel] = useState('');
  const [carPlate, setCarPlate] = useState('');
  const [vehicleSource, setVehicleSource] = useState('manual');
  const [vehicles, setVehicles] = useState([]);
  const [vehiclesLoaded, setVehiclesLoaded] = useState(false);
  const [vehiclesError, setVehiclesError] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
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
  const vehiclesLoading = canUseSavedVehicles && !vehiclesLoaded;

  // Load profile vehicles only for customers and ignore responses after unmount.
  useEffect(() => {
    if (!canUseSavedVehicles) return undefined;

    let cancelled = false;
    getVehiclesByUserToken(localStorage.getItem('token'))
      .then((savedVehicles) => {
        if (!cancelled) setVehicles(savedVehicles);
      })
      .catch((error) => {
        if (!cancelled) setVehiclesError(error.message);
      })
      .finally(() => {
        if (!cancelled) setVehiclesLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [canUseSavedVehicles, getVehiclesByUserToken]);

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
    // Keep the selected profile vehicle ID so the backend can verify ownership.
    const savedVehicle = vehicleSource === 'saved'
      ? vehicles.find((vehicle) => String(vehicle.id) === selectedVehicleId)
      : null;

    if (vehicleSource === 'saved' && !savedVehicle) return;

    addItems([
      {
        id: crypto.randomUUID(),
        serviceId: service.id,
        serviceName: service.name,
        priceCents: service.price_cents,
        vehicleId: savedVehicle?.id,
        carModel: savedVehicle
          ? [savedVehicle.make, savedVehicle.model, savedVehicle.year].filter(Boolean).join(' ')
          : carModel.trim(),
        carPlate: savedVehicle?.plate || carPlate.trim().toUpperCase(),
        date,
        time,
        notes: notes.trim(),
      },
    ]);
    setMessage(t('booking.added-to-cart', {
      service: service.name,
      count: items.length + 1,
    }));

    // Keep car and date so the user can quickly add more for the same car.
    setNotes('');
    setTime('');
  };

  return (
    <main className="booking-page">
      <Link className="booking-back-link" to="/services">
        <span aria-hidden="true">←</span> {t('booking.back-to-services')}
      </Link>
      <header className="booking-intro">
        <h1>{t('booking.title')}</h1>
        <p>{t('booking.description')}</p>
      </header>

      <form className="booking-form" onSubmit={handleSubmit}>
        <div className="booking-service-summary">
          <h2>{t('booking.selected-service', {service: service.name})}</h2>
          <p>{t('booking.duration', {duration: service.duration_minutes})}</p>
          <p>{t('booking.price', {price: formatPrice(service.price_cents)})}</p>
        </div>

        {canUseSavedVehicles && (
          <fieldset className="booking-vehicle-choice">
            <legend>{t('booking.vehicle-choice')}</legend>
            <label>
              <input
                type="radio"
                name="vehicle-source"
                value="manual"
                checked={vehicleSource === 'manual'}
                onChange={() => setVehicleSource('manual')}
              />
              {t('booking.vehicle-enter-manually')}
            </label>
            <label>
              <input
                type="radio"
                name="vehicle-source"
                value="saved"
                checked={vehicleSource === 'saved'}
                onChange={() => setVehicleSource('saved')}
                disabled={vehiclesLoading || vehicles.length === 0}
              />
              {t('booking.vehicle-from-profile')}
            </label>
            {vehiclesLoading && <p>{t('booking.loading-vehicles')}</p>}
            {vehiclesError && <p className="booking-error" role="alert">{vehiclesError}</p>}
            {!vehiclesLoading && vehicles.length === 0 && !vehiclesError && (
              <p>
                {t('booking.no-saved-vehicles')}{' '}
                <Link to="/profile">{t('booking.add-vehicle-to-profile')}</Link>
              </p>
            )}
          </fieldset>
        )}

        {vehicleSource === 'saved' && canUseSavedVehicles ? (
          <label className="booking-field">
            {t('booking.select-saved-vehicle')}
            <select
              value={selectedVehicleId}
              onChange={(event) => setSelectedVehicleId(event.target.value)}
              required
            >
              <option value="">{t('booking.choose-vehicle')}</option>
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {[vehicle.make, vehicle.model, vehicle.year].filter(Boolean).join(' ')}
                  {vehicle.plate ? ` (${vehicle.plate})` : ''}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <>
            <label className="booking-field">
              {t('booking.car-model')}
              <input
                type="text"
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                placeholder={t('booking.car-model-placeholder')}
                required
              />
            </label>

            <label className="booking-field">
              {t('booking.plate-number')}
              <input
                type="text"
                value={carPlate}
                onChange={(e) => setCarPlate(e.target.value.toUpperCase())}
                placeholder="e.g. ABC-123"
                pattern="(?=.*[A-Z])(?=.*[0-9])[A-Z0-9]+((-| )[A-Z0-9]+)?"
                maxLength={10}
                title={t('booking.plate-number-title')}
                required
              />
            </label>
          </>
        )}

        <div className="booking-field">
          {t('booking.date')}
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
            formatters={{
              formatCaption: (day) =>
                new Intl.DateTimeFormat(i18n.language, {
                  month: 'long',
                  year: 'numeric',
                }).format(day),
              formatWeekdayName: (day) =>
                new Intl.DateTimeFormat(i18n.language, {
                  weekday: 'short',
                }).format(day),
            }}
          />
          <button
            type="button"
            className="today-button"
            onClick={() => setMonth(new Date())}
          >
            {t('booking.current-month')}
          </button>
        </div>

        {date && (
          <div className="booking-field" key={date}>
            {t('booking.time')}
            {closedReason && (
              <p className="booking-error">
                {closedReason.startsWith('We are closed on ')
                  ? t('booking.closed-on', {
                      reason: closedReason.slice('We are closed on '.length),
                    })
                  : closedReason === 'Could not load free times, please try again'
                    ? t('booking.load-times-error')
                    : closedReason}
              </p>
            )}
            {!closedReason && slots.length === 0 && (
              <p className="booking-error">{t('booking.no-free-times')}</p>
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
          {t('booking.additional-information')}
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={6}
            placeholder={t('booking.additional-information-placeholder')}
          />
        </label>

        <button
          className="booking-submit-button"
          type="submit"
          disabled={
            date === '' ||
            time === '' ||
            (vehicleSource === 'saved' && !selectedVehicleId)
          }
        >
          {t('booking.add-to-cart-button')}
        </button>

        {message && (
          <div className="booking-added">
            <p className="booking-message">{message}</p>
            <div className="booking-added-links">
              <Link to="/services">
                <span aria-hidden="true">←</span> {t('booking.back-to-services')}
              </Link>
              <Link to="/cart">
                {t('booking.go-to-cart')} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        )}
      </form>
    </main>
  );
};

export default Booking;
