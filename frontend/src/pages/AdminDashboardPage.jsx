import { useState } from 'react';
import UsersPanel from '../components/admin/UsersPanel';
import CategoriesPanel from '../components/admin/CategoriesPanel';
import VenuesPanel from '../components/admin/VenuesPanel';
import EventsPanel from '../components/admin/EventsPanel';
import BookingsPanel from '../components/admin/BookingsPanel';

const TABS = [
  { key: 'users', label: 'Users', Component: UsersPanel },
  { key: 'events', label: 'Events', Component: EventsPanel },
  { key: 'categories', label: 'Categories', Component: CategoriesPanel },
  { key: 'venues', label: 'Venues', Component: VenuesPanel },
  { key: 'bookings', label: 'Bookings', Component: BookingsPanel },
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('users');
  const ActiveComponent = TABS.find((t) => t.key === activeTab).Component;

  return (
    <div className="page">
      <h1>Admin Dashboard</h1>
      <div className="admin-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={activeTab === tab.key ? 'admin-tab active' : 'admin-tab'}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="admin-tab-panel">
        <ActiveComponent />
      </div>
    </div>
  );
}
