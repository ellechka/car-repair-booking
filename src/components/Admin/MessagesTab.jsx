import { useEffect, useState } from 'react';
import { useAdminMessages } from '../../hooks/adminHooks.js';

const MESSAGE_STATUSES = ['new', 'in_review', 'quoted', 'accepted', 'declined', 'closed'];

// The MessagesTab component renders the messages management tab in the admin interface, allowing admins to view, change status, and delete contact messages.
const MessagesTab = () => {
    const { getContactMessages, patchContactMessageStatus, deleteContactMessage } = useAdminMessages();

    const [messages, setMessages] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        let cancelled = false;
        const token = localStorage.getItem('token');

        getContactMessages(token)
            .then((data) => { if (!cancelled) setMessages(data); })
            .catch((e) => { if (!cancelled) setError(e.message || 'Failed to load messages'); });

        return () => { cancelled = true; };
    }, [getContactMessages]);

    async function handleStatusChange(id, status) {
        const token = localStorage.getItem('token');
        try {
            await patchContactMessageStatus(id, status, token);
            setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
            setError('');
            setMessage('Status updated.');
        } catch (e) {
            setMessage('');
            setError(e.message || 'Failed to update status');
        }
    }

    async function handleDelete(contactMessage) {
        const confirmed = window.confirm(`Delete the message from ${contactMessage.name}?`);
        if (!confirmed) {
            return;
        }

        const token = localStorage.getItem('token');
        try {
            await deleteContactMessage(contactMessage.id, token);
            setMessages((prev) => prev.filter((m) => m.id !== contactMessage.id));
            setError('');
            setMessage('Message deleted.');
        } catch (e) {
            setMessage('');
            setError(e.message || 'Failed to delete message');
        }
    }

    return (
        <section id="panel-messages" role="tabpanel" aria-labelledby="tab-messages">
            <h2>Messages</h2>

            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            {messages === null && !error && <p>Loading...</p>}
            {messages?.length === 0 && <p>No messages yet.</p>}

            <ul className="admin-list">
                {messages?.map((m) => (
                    <li key={m.id} className="admin-card">
                        <h3>
                            {m.subject || '(no subject)'}
                            {m.status === 'new' && <span className="admin-badge">new</span>}
                        </h3>
                        <p>From: {m.name}, <a href={`mailto:${m.email}`}>{m.email}</a> {m.phone}</p>
                        <p>Sent: {new Date(m.created_at).toLocaleString('fi-FI')}</p>
                        <p className="admin-message-text">{m.message}</p>

                        <label>
                            Status
                            <select value={m.status} onChange={(event) => handleStatusChange(m.id, event.target.value)}>
                                {MESSAGE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </label>
                        <button type="button" className="admin-delete" onClick={() => handleDelete(m)}>Delete</button>
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default MessagesTab;
