import { useEffect, useState } from 'react';
import { useAdminUsers } from '../../hooks/adminHooks.js';

export const BOOKING_STATUSES = ['scheduled', 'in_progress', 'completed', 'cancelled'];

// Convert the datetime-local input value to the format expected by the backend
export const toDbDateTime = (value) => value.replace('T', ' ') + ':00';

const EMPTY_BOOKING = {
    user_id: '',
    guest_name: '',
    guest_email: '',
    guest_phone: '',
    service_id: '',
    booking_time: '',
    vehicle_description: '',
    customer_notes: '',
    status: 'scheduled',
};

const AddBookingForm = ({ services, onAdd, onCancel }) => {
    const { getUsers } = useAdminUsers();

    const [customers, setCustomers] = useState([]);
    const [isGuest, setIsGuest] = useState(false);
    const [draft, setDraft] = useState(EMPTY_BOOKING);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Load the list of customers when the component mounts
    useEffect(() => {
        const token = localStorage.getItem('token');
        getUsers('customer', token)
            .then(setCustomers)
            .catch((e) => setError(e.message || 'Failed to load customers'));
    }, [getUsers]);

    function handleChange(event) {
        const { name, value } = event.target;
        setDraft((current) => ({ ...current, [name]: value }));
        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        // Validate the form fields
        if (!isGuest && !draft.user_id) {
            setError('Choose a customer.');
            return;
        }
        if (isGuest && (!draft.guest_name.trim() || !draft.guest_email.trim() || !draft.guest_phone.trim())) {
            setError('Guest name, email and phone cannot be empty.');
            return;
        }
        if (!draft.service_id || !draft.booking_time || !draft.vehicle_description.trim()) {
            setError('Service, date and time, and vehicle cannot be empty.');
            return;
        }

        const newBooking = {
            items: [{
                service_id: Number(draft.service_id),
                booking_time: toDbDateTime(draft.booking_time),
                vehicle_description: draft.vehicle_description.trim(),
                customer_notes: draft.customer_notes.trim() || null,
            }],
            status: draft.status,
        };
        if (isGuest) {
            newBooking.guest = {
                name: draft.guest_name.trim(),
                email: draft.guest_email.trim(),
                phone: draft.guest_phone.trim(),
            };
        } else {
            newBooking.user_id = Number(draft.user_id);
        }

        setSaving(true);
        try {
            // The parent handles the API request and closes the form on success
            await onAdd(newBooking);
        } catch (requestError) {
            setError(requestError.message || 'Failed to add booking.');
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="admin-card">
            <h3>New booking</h3>

            <label className="admin-checkbox">
                <input type="checkbox" checked={isGuest} onChange={(event) => setIsGuest(event.target.checked)} />
                Guest (no account)
            </label>

            {isGuest ? (
                <>
                    <label>
                        Guest name
                        <input name="guest_name" value={draft.guest_name} onChange={handleChange} />
                    </label>
                    <label>
                        Guest email
                        <input name="guest_email" type="email" value={draft.guest_email} onChange={handleChange} />
                    </label>
                    <label>
                        Guest phone
                        <input name="guest_phone" type="tel" value={draft.guest_phone} onChange={handleChange} />
                    </label>
                </>
            ) : (
                <label>
                    Customer
                    <select name="user_id" value={draft.user_id} onChange={handleChange}>
                        <option value="">Choose...</option>
                        {customers.map((c) => (
                            <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                        ))}
                    </select>
                </label>
            )}

            <label>
                Service
                <select name="service_id" value={draft.service_id} onChange={handleChange}>
                    <option value="">Choose...</option>
                    {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </label>

            <label>
                Date and time (bookings start on the hour)
                <input name="booking_time" type="datetime-local" step={3600}
                       value={draft.booking_time} onChange={handleChange} />
            </label>

            <label>
                Vehicle (model and plate)
                <input name="vehicle_description" maxLength={200}
                       value={draft.vehicle_description} onChange={handleChange} />
            </label>

            <label>
                Notes (optional)
                <textarea name="customer_notes" rows={3} maxLength={500}
                          value={draft.customer_notes} onChange={handleChange} />
            </label>

            <label>
                Status
                <select name="status" value={draft.status} onChange={handleChange}>
                    {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
            </label>

            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={saving}>{saving ? 'Adding...' : 'Add booking'}</button>
            <button type="button" onClick={onCancel}>Cancel</button>
        </form>
    );
};

export default AddBookingForm;
