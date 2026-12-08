import { useEffect, useState } from 'react';
import { useAdminClosedDays } from '../../hooks/adminHooks.js';

// The ClosedDaysTab component lets the admin close the shop on a date, see the closed dates and reopen them.
const ClosedDaysTab = () => {
    const { getClosedDays, postClosedDay, deleteClosedDay } = useAdminClosedDays();

    const [closedDays, setClosedDays] = useState(null);
    const [date, setDate] = useState('');
    const [reason, setReason] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    // Today as 'YYYY-MM-DD' (sv-SE gives that format), so past dates can't be picked
    const today = new Date().toLocaleDateString('sv-SE');

    useEffect(() => {
        let cancelled = false;
        const token = localStorage.getItem('token');

        getClosedDays(token)
            .then((data) => { if (!cancelled) setClosedDays(data); })
            .catch((e) => { if (!cancelled) setError(e.message || 'Failed to load closed days'); });

        return () => { cancelled = true; };
    }, [getClosedDays]);

    async function handleAdd(event) {
        event.preventDefault();
        if (!date || !reason.trim()) {
            setError('Pick a date and write a reason.');
            return;
        }

        const token = localStorage.getItem('token');
        setSaving(true);
        try {
            const result = await postClosedDay({ date, reason: reason.trim() }, token);
            // Keep the list in date order, like the backend sends it
            setClosedDays((prev) =>
                [...(prev ?? []), { date: result.date, reason: result.reason }]
                    .sort((a, b) => a.date.localeCompare(b.date))
            );
            setDate('');
            setReason('');
            setError('');
            // Existing bookings are not cancelled automatically, so tell the admin what to do
            setMessage(result.existingBookings > 0
                ? `${result.message} Contact those customers and cancel or move the bookings in the Bookings tab.`
                : result.message);
        } catch (e) {
            setMessage('');
            setError(e.message || 'Failed to add closed day');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(closedDay) {
        const confirmed = window.confirm(`Open the shop again on ${closedDay.date}?`);
        if (!confirmed) {
            return;
        }

        const token = localStorage.getItem('token');
        try {
            await deleteClosedDay(closedDay.date, token);
            setClosedDays((prev) => prev.filter((d) => d.date !== closedDay.date));
            setError('');
            setMessage(`${closedDay.date} is open again.`);
        } catch (e) {
            setMessage('');
            setError(e.message || 'Failed to remove closed day');
        }
    }

    return (
        <section id="panel-closed-days" role="tabpanel" aria-labelledby="tab-closed-days">
            <h2>Closed days</h2>
            <p>Sundays and public holidays are closed automatically. Add other days here.</p>

            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            <form onSubmit={handleAdd} className="admin-card">
                <h3>Close the shop</h3>
                <label>
                    Date
                    <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} required />
                </label>
                <label>
                    Reason (shown to customers)
                    <input type="text" value={reason} maxLength={255} onChange={(e) => setReason(e.target.value)} required />
                </label>
                <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Close this day'}</button>
            </form>

            {closedDays === null && !error && <p>Loading...</p>}
            {closedDays?.length === 0 && <p>No closed days.</p>}

            <ul className="admin-list">
                {closedDays?.map((d) => (
                    <li key={d.date} className="admin-card">
                        <h3>{d.date}</h3>
                        <p>{d.reason}</p>
                        <button type="button" className="admin-delete" onClick={() => handleDelete(d)}>Open again</button>
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default ClosedDaysTab;
