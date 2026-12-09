import { useEffect, useState } from 'react';
import { useAdminBookings } from '../../hooks/adminHooks.js';
import { useServices } from '../../hooks/apiHooks.js';
import BookingCard from './BookingCard.jsx';
import AddBookingForm from './AddBookingForm.jsx';
import {useTranslation} from 'react-i18next';

// The AdminBookingsTab component renders the bookings management tab in the admin interface, allowing admins to view, add, edit, and delete bookings.
const AdminBookingsTab = () => {
    const {t} = useTranslation();
    const { getAllBookings, postBookingByAdmin, patchBookingByAdmin, deleteBookingByAdmin } = useAdminBookings();
    const { services } = useServices();

    const [bookings, setBookings] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [adding, setAdding] = useState(false);

    // Load the list of bookings from the backend
    async function loadBookings() {
        const token = localStorage.getItem('token');
        try {
            setBookings(await getAllBookings(token));
        } catch (e) {
            setError(e.message || t('admin.bookings.load-error'));
        }
    }

    useEffect(() => {
        let cancelled = false;
        const token = localStorage.getItem('token');

        getAllBookings(token)
            .then((data) => { if (!cancelled) setBookings(data); })
            .catch((e) => { if (!cancelled) setError(e.message || t('admin.bookings.load-error')); });

        return () => { cancelled = true; };
    }, [getAllBookings, t]);


    async function handleAdd(inputs) {
        const token = localStorage.getItem('token');
        await postBookingByAdmin(inputs, token);

        setAdding(false);
        setError('');
        setMessage(t('admin.bookings.added'));
        await loadBookings();
    }

    // Update the booking by its id
    async function handleSave(id, inputs) {
        const token = localStorage.getItem('token');
        await patchBookingByAdmin(id, inputs, token);

        setError('');
        setMessage(t('admin.bookings.updated'));
        await loadBookings();
    }

    async function handleDelete(id) {
        const token = localStorage.getItem('token');
        try {
            await deleteBookingByAdmin(id, token);
            setBookings((prev) => prev.filter((b) => b.id !== id));
            setError('');
            setMessage(t('admin.bookings.deleted'));
        } catch (e) {
            setMessage('');
            setError(e.message || t('admin.bookings.delete-error'));
        }
    }

    return (
        <section id="panel-bookings" role="tabpanel" aria-labelledby="tab-bookings">
            <h2>{t('admin.tabs.bookings')}</h2>

            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            {adding ? (
                <AddBookingForm services={services} onAdd={handleAdd} onCancel={() => setAdding(false)} />
            ) : (
                <button type="button" onClick={() => { setMessage(''); setAdding(true); }}>
                    {t('admin.bookings.add-button')}
                </button>
            )}

            {bookings === null && !error && <p>{t('admin.loading')}</p>}
            {bookings?.length === 0 && <p>{t('admin.bookings.empty')}</p>}

            <ul className="admin-list">
                {bookings?.map((b) => (
                    <BookingCard key={b.id} booking={b} services={services} onSave={handleSave} onDelete={handleDelete} />
                ))}
            </ul>
        </section>
    );
};

export default AdminBookingsTab;
