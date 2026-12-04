import {useEffect, useState} from 'react';
import {useBookings} from '../../hooks/bookingHooks';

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
        <section id="panel-bookings" role="tabpanel" aria-labelledby="tab-bookings">
            <h2>Bookings</h2>
            {error && <p>{error}</p>}
            {!error && bookings === null && <p>Loading…</p>}
            {bookings?.length === 0 && <p>No bookings yet.</p>}

            {bookings?.map((booking) =>
                booking.items.map((item, i) => (
                    <article key={`${booking.id}-${i}`}>
                        <h3>{item.service_name}</h3>
                        <p>Vehicle: {item.vehicle_description}</p>
                        <p>Date: {new Date(item.booking_time).toLocaleDateString()}</p>
                        <p>Status: {booking.status.replace('_', ' ')}</p>
                    </article>
                ))
            )}
        </section>
    );
};

export default BookingsTab;
