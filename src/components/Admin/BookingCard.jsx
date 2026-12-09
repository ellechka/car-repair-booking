import { useState } from 'react';
import formatPrice from '../../utils/formatPrice';
import { BOOKING_STATUSES, toDbDateTime } from './AddBookingForm.jsx';
import {useTranslation} from 'react-i18next';

// Convert the booking items to a draft format for editing
const toDraftItems = (items) => items.map((item) => ({
    id: item.id,
    service_id: String(item.service_id),
    booking_time: item.booking_time,
    vehicle_description: item.vehicle_description ?? '',
    customer_notes: item.customer_notes ?? '',
}));

const BookingCard = ({ booking, services, onSave, onDelete }) => {
    const {t} = useTranslation();
    const isGuest = booking.user_id === null;

    const [editing, setEditing] = useState(false);
    const [status, setStatus] = useState(booking.status);
    const [guest, setGuest] = useState(booking.customer);
    const [items, setItems] = useState(toDraftItems(booking.items));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Start editing the booking, initializing the form fields with the current booking data
    function startEditing() {
        setStatus(booking.status);
        setGuest(booking.customer);
        setItems(toDraftItems(booking.items));
        setError('');
        setEditing(true);
    }

    function cancelEditing() {
        setError('');
        setEditing(false);
    }

    function handleGuestChange(event) {
        const { name, value } = event.target;
        setGuest((current) => ({ ...current, [name]: value }));
        setError('');
    }

    // Handle changes to a booking item in the form, updating the corresponding item in the state
    function handleItemChange(index, event) {
        const { name, value } = event.target;
        setItems((current) => current.map((item, i) => (i === index ? { ...item, [name]: value } : item)));
        setError('');
    }

    // Ask before deleting the booking, and call the onDelete callback if confirmed
    function handleDelete() {
        const confirmed = window.confirm(t('admin.bookings.delete-confirm', {
            id: booking.id,
            name: booking.customer.name,
        }));
        if (confirmed) {
            onDelete(booking.id);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (items.some((item) => !item.booking_time || !item.vehicle_description.trim())) {
            setError(t('admin.bookings.required-fields'));
            return;
        }

        const updated = {
            status,
            items: items.map((item) => ({
                id: item.id,
                service_id: Number(item.service_id),
                booking_time: toDbDateTime(item.booking_time),
                vehicle_description: item.vehicle_description.trim(),
                customer_notes: item.customer_notes.trim() || null,
            })),
        };
        if (isGuest) {
            updated.guest = { name: guest.name, email: guest.email, phone: guest.phone };
        }

        setSaving(true);
        try {
            await onSave(booking.id, updated);
            setEditing(false);
        } catch (requestError) {
            setError(requestError.message || t('admin.bookings.save-error'));
        } finally {
            setSaving(false);
        }
    }

    if (!editing) {
        return (
            <li className="admin-card">
                <h3>
                    #{booking.id} {booking.customer.name}
                    {isGuest && <span className="admin-badge">{t('admin.bookings.guest')}</span>}
                    <span className={`admin-badge status-${booking.status}`}>{t(`admin.booking-status.${booking.status}`)}</span>
                </h3>
                <p>{booking.customer.email} {booking.customer.phone}</p>
                {booking.items.map((item) => (
                    <p key={item.id}>
                        <strong>{item.service_name}</strong> {item.booking_time.replace('T', ' ')},
                        {' '}{item.vehicle_description}, {formatPrice(item.price_cents)}
                        {item.customer_notes && <em> “{item.customer_notes}”</em>}
                    </p>
                ))}
                <button type="button" onClick={startEditing}>{t('editing-buttons.edit')}</button>
                <button type="button" className="admin-delete" onClick={handleDelete}>{t('editing-buttons.delete')}</button>
            </li>
        );
    }

    return (
        <li className="admin-card">
            <form onSubmit={handleSubmit}>
                <h3>{t('admin.bookings.booking-number', {id: booking.id})}</h3>

                <label>
                    {t('admin.bookings.status')}
                    <select value={status} onChange={(event) => setStatus(event.target.value)}>
                        {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{t(`admin.booking-status.${s}`)}</option>)}
                    </select>
                </label>

                {isGuest && (
                    <>
                        <label>
                            {t('admin.bookings.guest-name')}
                            <input name="name" value={guest.name ?? ''} onChange={handleGuestChange} />
                        </label>
                        <label>
                            {t('admin.bookings.guest-email')}
                            <input name="email" type="email" value={guest.email ?? ''} onChange={handleGuestChange} />
                        </label>
                        <label>
                            {t('admin.bookings.guest-phone')}
                            <input name="phone" type="tel" value={guest.phone ?? ''} onChange={handleGuestChange} />
                        </label>
                    </>
                )}

                {items.map((item, index) => (
                    <fieldset key={item.id}>
                        <legend>{t('admin.bookings.service-number', {number: index + 1})}</legend>
                        <label>
                            {t('admin.bookings.service')}
                            <select name="service_id" value={item.service_id}
                                    onChange={(event) => handleItemChange(index, event)}>
                                {/* A service that is no longer offered is not in the list, keep the booked one */}
                                {!services.some((s) => String(s.id) === item.service_id) && (
                                    <option value={item.service_id}>{booking.items[index].service_name}</option>
                                )}
                                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </label>
                        <label>
                            {t('admin.bookings.date-time')}
                            <input name="booking_time" type="datetime-local" step={3600}
                                   value={item.booking_time} onChange={(event) => handleItemChange(index, event)} />
                        </label>
                        <label>
                            {t('admin.bookings.vehicle')}
                            <input name="vehicle_description" maxLength={200}
                                   value={item.vehicle_description} onChange={(event) => handleItemChange(index, event)} />
                        </label>
                        <label>
                            {t('admin.bookings.notes')}
                            <textarea name="customer_notes" rows={2} maxLength={500}
                                      value={item.customer_notes} onChange={(event) => handleItemChange(index, event)} />
                        </label>
                    </fieldset>
                ))}

                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={saving}>{saving ? t('admin.saving') : t('editing-buttons.save')}</button>
                <button type="button" onClick={cancelEditing}>{t('editing-buttons.cancel')}</button>
            </form>
        </li>
    );
};

export default BookingCard;
