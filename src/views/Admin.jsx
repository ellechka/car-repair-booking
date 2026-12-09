import {useState} from 'react';
import './Profile.css';
import './Admin.css';
import UsersTab from '../components/Admin/UsersTab.jsx';
import AdminBookingsTab from '../components/Admin/AdminBookingsTab.jsx';
import MessagesTab from '../components/Admin/MessagesTab.jsx';
import ClosedDaysTab from '../components/Admin/ClosedDaysTab.jsx';
import {useTranslation} from 'react-i18next';

const TABS = [
  {id: 'employees', key: 'employees'},
  {id: 'customers', key: 'customers'},
  {id: 'bookings', key: 'bookings'},
  {id: 'messages', key: 'messages'},
  {id: 'closed-days', key: 'closed-days'},
];

// The Admin component renders the admin page with tabs for managing employees, customers, bookings, and messages.
const Admin = () => {
  const {t} = useTranslation();
  const [activeTab, setActiveTab] = useState('employees');

  return (
    <main className="profile admin-page">
      <h1>{t('admin.title')}</h1>
      <div role="tablist" aria-label={t('admin.sections')}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {t(`admin.tabs.${tab.key}`)}
          </button>
        ))}
      </div>

      {activeTab === 'employees' && (
        <UsersTab key="employee" role="employee" title={t('admin.tabs.employees')} />
      )}
      {activeTab === 'customers' && (
        <UsersTab key="customer" role="customer" title={t('admin.tabs.customers')} />
      )}
      {activeTab === 'bookings' && <AdminBookingsTab />}
      {activeTab === 'messages' && <MessagesTab />}
      {activeTab === 'closed-days' && <ClosedDaysTab />}
    </main>
  );
};

export default Admin;
