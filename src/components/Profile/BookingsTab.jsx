import {useEffect, useState} from 'react';
import {Link} from 'react-router';
import {useBookings} from '../../hooks/bookingHooks';
import {useTranslation} from 'react-i18next';

const BookingItem = ({item}) => {
  const {t, i18n} = useTranslation();
  const [showVehicle, setShowVehicle] = useState(false);
  const bookingDate = new Date(item.booking_time);

  return (
    <article className="profile-booking-card">
      <div className="profile-booking-column profile-booking-service">
        <h3>{t('profile.bookings.service')}</h3>
        <p>{item.service_name}</p>
      </div>
      <div className="profile-booking-column">
        <h3>{t('profile.bookings.date')}</h3>
        <p>{new Intl.DateTimeFormat(i18n.language).format(bookingDate)}</p>
      </div>
      <div className="profile-booking-column">
        <h3>{t('profile.bookings.time')}</h3>
        <p>
          {bookingDate.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
      <div className="profile-booking-vehicle">
        <button type="button" onClick={() => setShowVehicle((show) => !show)}>
          {showVehicle ? t('profile.bookings.hide-vehicle') : t('profile.bookings.show-vehicle')}
        </button>
        {showVehicle && <p>{item.vehicle_description}</p>}
      </div>
    </article>
  );
};

const BookingsTab = () => {
  const {t} = useTranslation();
  const {getMyBookings} = useBookings();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyBookings()
      .then(setBookings)
      .catch((e) => setError(e.message || t('profile.bookings.load-error')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      className="profile-tab-panel profile-bookings-panel"
      id="panel-bookings"
      role="tabpanel"
      aria-labelledby="tab-bookings"
    >
      <div className="profile-bookings-heading">
        <div>
          <h2>{t('profile.tabs.bookings')}</h2>
          <p className="profile-tab-description">
          {t('profile.bookings.description')}
          </p>
        </div>
        <Link to="/services">{t('profile.bookings.go-to-services')} →</Link>
      </div>
      {error && <p role="alert">{error}</p>}
      {!error && bookings === null && <p>{t('profile.loading')}</p>}
      {bookings?.length === 0 && <p>{t('profile.bookings.empty')}</p>}

      {bookings?.map((booking) =>
        booking.items.map((item) => <BookingItem key={item.id} item={item} />)
      )}
    </section>
  );
};

export default BookingsTab;
