import { useEffect, useState } from 'react';
import { useAdminClosedDays } from '../../hooks/adminHooks.js';
import {useTranslation} from 'react-i18next';

// The ClosedDaysTab component lets the admin close the shop on a date, see the closed dates and reopen them.
const ClosedDaysTab = () => {
    const {t} = useTranslation();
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
            .catch((e) => { if (!cancelled) setError(e.message || t('admin.closed-days.load-error')); });

        return () => { cancelled = true; };
    }, [getClosedDays, t]);

    async function handleAdd(event) {
        event.preventDefault();
        if (!date || !reason.trim()) {
            setError(t('admin.closed-days.required-fields'));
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
                ? t('admin.closed-days.added-with-bookings', {count: result.existingBookings})
                : t('admin.closed-days.added'));
        } catch (e) {
            setMessage('');
            setError(e.message || t('admin.closed-days.add-error'));
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(closedDay) {
        const confirmed = window.confirm(t('admin.closed-days.open-confirm', {date: closedDay.date}));
        if (!confirmed) {
            return;
        }

        const token = localStorage.getItem('token');
        try {
            await deleteClosedDay(closedDay.date, token);
            setClosedDays((prev) => prev.filter((d) => d.date !== closedDay.date));
            setError('');
            setMessage(t('admin.closed-days.opened', {date: closedDay.date}));
        } catch (e) {
            setMessage('');
            setError(e.message || t('admin.closed-days.remove-error'));
        }
    }

    return (
        <section id="panel-closed-days" role="tabpanel" aria-labelledby="tab-closed-days">
            <h2>{t('admin.tabs.closed-days')}</h2>
            <p>{t('admin.closed-days.description')}</p>

            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            <form onSubmit={handleAdd} className="admin-card">
                <h3>{t('admin.closed-days.close-title')}</h3>
                <label>
                    {t('admin.closed-days.date')}
                    <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} required />
                </label>
                <label>
                    {t('admin.closed-days.reason')}
                    <input type="text" value={reason} maxLength={255} onChange={(e) => setReason(e.target.value)} required />
                </label>
                <button type="submit" disabled={saving}>{saving ? t('admin.saving') : t('admin.closed-days.close-button')}</button>
            </form>

            {closedDays === null && !error && <p>{t('admin.loading')}</p>}
            {closedDays?.length === 0 && <p>{t('admin.closed-days.empty')}</p>}

            <ul className="admin-list">
                {closedDays?.map((d) => (
                    <li key={d.date} className="admin-card">
                        <h3>{d.date}</h3>
                        <p>{d.reason}</p>
                        <button type="button" className="admin-delete" onClick={() => handleDelete(d)}>{t('admin.closed-days.open-again')}</button>
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default ClosedDaysTab;
