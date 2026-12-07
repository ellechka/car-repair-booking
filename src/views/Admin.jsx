import { useState } from 'react';
import './Profile.css';
import './Admin.css';
import UsersTab from '../components/Admin/UsersTab.jsx';
import AdminBookingsTab from '../components/Admin/AdminBookingsTab.jsx';
import MessagesTab from '../components/Admin/MessagesTab.jsx';

const TABS = [
    { id: 'employees', label: 'Employees' },
    { id: 'customers', label: 'Customers' },
    { id: 'bookings', label: 'Bookings' },
    { id: 'messages', label: 'Messages' },
];

// The Admin component renders the admin page with tabs for managing employees, customers, bookings, and messages.
const Admin = () => {
    const [activeTab, setActiveTab] = useState('employees');

    return (
        <main className="profile admin-page">
            <h1>Admin</h1>
            <div role="tablist" aria-label="Admin sections">
                {TABS.map((tab) => (
                    <button key={tab.id}
                            id={`tab-${tab.id}`}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            aria-controls={`panel-${tab.id}`}
                            onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'employees' && <UsersTab key="employee" role="employee" title="Employees" />}
            {activeTab === 'customers' && <UsersTab key="customer" role="customer" title="Customers" />}
            {activeTab === 'bookings' && <AdminBookingsTab />}
            {activeTab === 'messages' && <MessagesTab />}
        </main>
    );
};

export default Admin;
