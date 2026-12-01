import {useEffect, useState} from 'react';
import {useBookings} from '../hooks/bookingHooks';
import './Employee.css';

export const employeeAccount = {
  email: 'employee@autokorjaamo.fi',
  password: 'Employee123!',
  role: 'employee',
  name: 'Alex Morgan',
  position: 'Service technician',
};

const COLUMNS = [
  {status: 'scheduled', title: 'TODO'},
  {status: 'in_progress', title: 'In progress'},
  {status: 'completed', title: 'Done'},
];

const Employee = () => {
  const {getBookings, updateBookingStatus} = useBookings();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBookings()
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const move = async (id, status) => {
    try {
      await updateBookingStatus(id, status);
      setBookings((all) => all.map((b) => (b.id === id ? {...b, status} : b)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="employee-page">
      <h1>Employee page</h1>
      <p className="employee-welcome">Welcome, {employeeAccount.name}.</p>
      {loading && <p>Loading bookings…</p>}
      {error && <p>{error}</p>}
      <div className="employee-work-list">
        {COLUMNS.map((column, i) => (
          <section key={column.status} className={`employee-work-card column-${column.status}`}>
            <h2>{column.title}</h2>
            {bookings
              .filter((b) => b.status === column.status)
              .sort((a, b) => a.items[0].booking_time.localeCompare(b.items[0].booking_time))
              .map((b) => (
                <div key={b.id} className="booking-card">
                  <strong>{b.items.map((item) => item.service_name).join(', ')}</strong>
                  <div>{b.items[0].vehicle_description}</div>
                  <div>{new Date(b.items[0].booking_time).toLocaleString('fi-FI')}</div>
                  <div>{b.customer.name}</div>
                  <div>{b.customer.phone}</div>
                  {b.items.map((item, j) => item.customer_notes && <em key={j}>“{item.customer_notes}”</em>)}
                  <div>
                    {i > 0 && (
                      <button onClick={() => move(b.id, COLUMNS[i - 1].status)}>← {COLUMNS[i - 1].title}</button>
                    )}
                    {i < COLUMNS.length - 1 && (
                      <button onClick={() => move(b.id, COLUMNS[i + 1].status)}>{COLUMNS[i + 1].title} →</button>
                    )}
                  </div>
                </div>
              ))}
          </section>
        ))}
      </div>
    </main>
  );
};

export default Employee;
