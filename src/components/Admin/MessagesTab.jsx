import { useEffect, useState } from 'react';
import { useAdminMessages } from '../../hooks/adminHooks.js';
import {useTranslation} from 'react-i18next';

const MESSAGE_STATUSES = ['new', 'in_review', 'quoted', 'accepted', 'declined', 'closed'];

// The MessagesTab component renders the messages management tab in the admin interface, allowing admins to view, change status, and delete contact messages.
const MessagesTab = () => {
    const {t, i18n} = useTranslation();
    const { getContactMessages, patchContactMessageStatus, deleteContactMessage } = useAdminMessages();

    const [messages, setMessages] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        let cancelled = false;
        const token = localStorage.getItem('token');

        getContactMessages(token)
            .then((data) => { if (!cancelled) setMessages(data); })
            .catch((e) => { if (!cancelled) setError(e.message || t('admin.messages.load-error')); });

        return () => { cancelled = true; };
    }, [getContactMessages, t]);

    async function handleStatusChange(id, status) {
        const token = localStorage.getItem('token');
        try {
            await patchContactMessageStatus(id, status, token);
            setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
            setError('');
            setMessage(t('admin.messages.status-updated'));
        } catch (e) {
            setMessage('');
            setError(e.message || t('admin.messages.status-error'));
        }
    }

    async function handleDelete(contactMessage) {
        const confirmed = window.confirm(t('admin.messages.delete-confirm', {name: contactMessage.name}));
        if (!confirmed) {
            return;
        }

        const token = localStorage.getItem('token');
        try {
            await deleteContactMessage(contactMessage.id, token);
            setMessages((prev) => prev.filter((m) => m.id !== contactMessage.id));
            setError('');
            setMessage(t('admin.messages.deleted'));
        } catch (e) {
            setMessage('');
            setError(e.message || t('admin.messages.delete-error'));
        }
    }

    return (
        <section id="panel-messages" role="tabpanel" aria-labelledby="tab-messages">
            <h2>{t('admin.tabs.messages')}</h2>

            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            {messages === null && !error && <p>{t('admin.loading')}</p>}
            {messages?.length === 0 && <p>{t('admin.messages.empty')}</p>}

            <ul className="admin-list">
                {messages?.map((m) => (
                    <li key={m.id} className="admin-card">
                        <h3>
                            {m.subject || t('admin.messages.no-subject')}
                            {m.status === 'new' && <span className="admin-badge">{t('admin.messages.statuses.new')}</span>}
                        </h3>
                        <p>{t('admin.messages.from')}: {m.name}, <a href={`mailto:${m.email}`}>{m.email}</a> {m.phone}</p>
                        <p>{t('admin.messages.sent')}: {new Intl.DateTimeFormat(i18n.language, {dateStyle: 'short', timeStyle: 'short'}).format(new Date(m.created_at))}</p>
                        <p className="admin-message-text">{m.message}</p>

                        <label>
                            {t('admin.messages.status')}
                            <select value={m.status} onChange={(event) => handleStatusChange(m.id, event.target.value)}>
                                {MESSAGE_STATUSES.map((s) => <option key={s} value={s}>{t(`admin.messages.statuses.${s}`)}</option>)}
                            </select>
                        </label>
                        <button type="button" className="admin-delete" onClick={() => handleDelete(m)}>{t('editing-buttons.delete')}</button>
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default MessagesTab;
