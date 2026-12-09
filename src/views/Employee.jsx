import {useEffect, useState} from 'react';
import {useBookings} from '../hooks/bookingHooks';
import {useUser} from '../hooks/apiHooks';
import {useTranslation} from 'react-i18next';
import './Employee.css';

// 'YYYY-MM-DD' in the browser's local time (sv-SE formats dates that way)
const toDay = (d) => d.toLocaleDateString('sv-SE');

// Shop hours and bays, same as in the backend (slots.js)
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const BAYS = [1, 2];

// One job card, used both in the grid and in the unassigned list
const JobCard = ({job, onUpdate, style}) => {
  const {t} = useTranslation();
  const start = new Date(job.booking_time).getHours(); // local time, e.g. 10

  // The dropdown gives a string: "" means no bay, otherwise "1" or "2"
  const changeBay = (e) => {
    if (e.target.value === '') {
      onUpdate(job.id, {bay: null});
    } else {
      onUpdate(job.id, {bay: Number(e.target.value)});
    }
  };

  return (
    <article className={'job job--' + job.status} style={style}>
      <strong>{job.service_name}</strong>
      {job.status === 'in_progress' && <span> {t('employee.status.in-progress')}</span>}
      {job.status === 'completed' && <span> {t('employee.status.completed')}</span>}
      <div>
        {start}:00–{start + job.hours}:00, {job.vehicle_description}
      </div>
      <details>
        <summary>{job.customer.name}</summary>
        <div>{job.customer.phone}</div>
        {job.customer_notes && <p>"{job.customer_notes}"</p>}
      </details>
      <label>
        {t('employee.bay')}:
        <select value={job.bay ?? ''} onChange={changeBay}>
          <option value="">-</option>
          {BAYS.map((bay) => (
            <option key={bay} value={bay}>
              {t('employee.bay')} {bay}
            </option>
          ))}
        </select>
      </label>

      {/* Start needs a bay, the backend checks this too */}
      {job.status === 'scheduled' && (
        <button
          onClick={() => onUpdate(job.id, {status: 'in_progress'})}
          disabled={!job.bay}
        >
          {t('employee.start')}
        </button>
      )}
      {job.status === 'in_progress' && (
        <>
          <button onClick={() => onUpdate(job.id, {status: 'scheduled'})}>
            {t('employee.back')}
          </button>
          <button onClick={() => onUpdate(job.id, {status: 'completed'})}>
            {t('employee.complete')}
          </button>
        </>
      )}
      {job.status === 'completed' && (
        <button onClick={() => onUpdate(job.id, {status: 'in_progress'})}>
          {t('employee.undo')}
        </button>
      )}
    </article>
  );
};

const Employee = () => {
  const {t, i18n} = useTranslation();
  const {getBookings, updateItem} = useBookings();
  const [date, setDate] = useState(() => toDay(new Date()));
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState('');
  const [reloads, setReloads] = useState(0); // bump to fetch the day again
  const {getUserByToken} = useUser();
  const [userName, setUserName] = useState('');

  // Name of the logged-in employee for the welcome text
  useEffect(() => {
    getUserByToken(localStorage.getItem('token'))
      .then((user) => setUserName(user.name))
      .catch(() => {}); // no name is fine, the bookings request shows any login problem
  }, [getUserByToken]);

  useEffect(() => {
    getBookings(date)
      .then((bookings) =>
        // one entry per job, each carrying its booking's customer
        setJobs(
          bookings
            .flatMap((b) =>
              b.items.map((item) => ({...item, customer: b.customer}))
            )
            .filter((job) => job.status !== 'cancelled')
        )
      )
      .catch((err) => setError(err.message));
  }, [date, reloads, getBookings]);

  const update = async (id, changes) => {
    setError('');
    try {
      await updateItem(id, changes);
    } catch (err) {
      setError(err.message);
    }
    setReloads((n) => n + 1);
  };

  // move the date by whole days; noon avoids time zone / DST edge cases
  const shiftDay = (days) => {
    const d = new Date(date + 'T12:00');
    d.setDate(d.getDate() + days);
    setDate(toDay(d));
  };
  const assigned = jobs.filter((job) => job.bay !== null);
  const unassigned = jobs.filter((job) => job.bay === null);

  // Grid position: column 1 is the hours, so bay 1 is column 2.
  // Row 1 is the headers, so 8:00 is row 2 (8 - 6 = 2).
  const gridPlace = (job) => {
    const start = new Date(job.booking_time).getHours();
    return {
      gridColumn: job.bay + 1,
      gridRow: start - 6 + ' / span ' + job.hours,
    };
  };

  return (
    <main className="employee-page">
      <h1>{t('employee.title')}</h1>
      {userName && <h2 className="employee-welcome">{t('employee.welcome', {name: userName})}</h2>}
      <div className="employee-date-controls">
        <button onClick={() => shiftDay(-1)} aria-label={t('employee.previous-day')}>
          {t('employee.previous')}
        </button>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button onClick={() => shiftDay(1)} aria-label={t('employee.next-day')}>
          {t('employee.next')}
        </button>
        <button onClick={() => setDate(toDay(new Date()))}>{t('employee.today')}</button>
      </div>
      {error && (
        <p role="alert" className="employee-error">
          {error}
        </p>
      )}
      <div className="day-layout">
        <div className="day-grid">
          {BAYS.map((bay) => (
            <strong key={bay} style={{gridColumn: bay + 1, gridRow: 1}}>
              Bay {bay}
            </strong>
          ))}
          {HOURS.map((hour) => (
            <span key={hour} style={{gridColumn: '1 / -1', gridRow: hour - 6}}>
              {new Intl.NumberFormat(i18n.language, {minimumIntegerDigits: 2}).format(hour)}:00
            </span>
          ))}
          {assigned.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onUpdate={update}
              style={gridPlace(job)}
            />
          ))}
        </div>

        <aside className="day-unassigned">
          <h2>{t('employee.unassigned')}</h2>
          {unassigned.length === 0 && <p>{t('employee.no-unassigned')}</p>}
          {unassigned.map((job) => (
            <JobCard key={job.id} job={job} onUpdate={update} />
          ))}
        </aside>
      </div>
    </main>
  );
};

export default Employee;
