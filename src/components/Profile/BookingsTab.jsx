import {useEffect, useState} from 'react';
import {Link} from 'react-router';
import {useBookings} from '../../hooks/bookingHooks';

const BookingItem = ({item}) => {
    const [showVehicle, setShowVehicle] = useState(false);
    const bookingDate = new Date(item.booking_time);

    return (
        <article className="profile-booking-card">
            <div className="profile-booking-column profile-booking-service">
                <h3>Service</h3>
                <p>{item.service_name}</p>
            </div>
            <div className="profile-booking-column">
                <h3>Date</h3>
                <p>{bookingDate.toLocaleDateString('en-GB')}</p>
            </div>
            <div className="profile-booking-column">
                <h3>Time</h3>
                <p>{bookingDate.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'})}</p>
            </div>
            <div className="profile-booking-vehicle">
                <button type="button" onClick={() => setShowVehicle((show) => !show)}>
                    {showVehicle ? 'Hide vehicle details' : 'See vehicle’s details'}
                </button>
                {showVehicle && <p>{item.vehicle_description}</p>}
            </div>
        </article>
    );
};

const BookingsTab = () => {
    const {getMyBookings} = useBookings();
    const [bookings, setBookings] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        getMyBookings()
            .then(setBookings)
            .catch((e) => setError(e.message || 'Failed to load bookings'));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <section className="profile-tab-panel profile-bookings-panel" id="panel-bookings" role="tabpanel" aria-labelledby="tab-bookings">
            <div className="profile-bookings-heading">
                <div>
                    <h2>My bookings</h2>
                    <p className="profile-tab-description">Keep track of your service appointments in one place.</p>
                </div>
                <Link to="/services">Go to services →</Link>
            </div>
            {error && <p role="alert">{error}</p>}
            {!error && bookings === null && <p>Loading…</p>}
            {bookings?.length === 0 && <p>No bookings yet.</p>}

            {bookings?.map((booking) =>
                booking.items.map((item) => (
                    <BookingItem key={item.id} item={item} />
                ))
            )}
        </section>
    );
};

export default BookingsTab;
