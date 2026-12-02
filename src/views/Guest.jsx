import { Link } from 'react-router';
import GarageMap from '../components/GarageMap';
import { useServices } from '../hooks/apiHooks';
import { formatPrice } from './menu/booking.jsx';
import './Guest.css';

// TODO: replace with the garage's real address
const address = 'Mannerheimintie 1, Helsinki';

const steps = [
  ['1', 'Choose a repair', 'Browse the repairs and services, then pick what your car needs.'],
  ['2', 'Pick a time', 'Choose a free slot that suits you and confirm the booking.'],
  ['3', 'Bring your car', 'Drop off your car. We can follow the repair status online.'],
];

const Guest = () => {
  const { services } = useServices();

  return (
  <div className="guest-page">
    <section className="guest-hero">
        <p className="eyebrow">Reliable care for every journey</p>
        <h1>Car repairs and maintenance, booked online</h1>
        <p>Pick a repair, choose a time and bring your car in. Prices shown upfront.</p>
        <a className="button button-primary" href="#repairs">Book a repair <span aria-hidden="true">→</span></a>
        <a className="hero-note" href="#how-it-works">Can't find your repair? Send us an enquiry</a>
      </section>
    <main>
    <section className="repair-section" id="repairs" aria-labelledby="repairs-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Our services</p>
            <h2 id="repairs-title">What does your car need?</h2>
          </div>
          <p>Transparent pricing and expert mechanics, all in one place.</p>
        </div>
        <div className="repair-grid">
          {/* Shows a preview of the first 6 services from the API */}
          {services.slice(0, 6).map((service) => (
            <article className="repair-card" key={service.id}>
              <div>
                <h3>{service.name}</h3>
                <p>{formatPrice(service.price_cents)}</p>
                <small>approx. {service.duration_minutes} min</small>
              </div>
            </article>
          ))}
        </div>
        <Link className="button button-primary see-all-services" to="/services">
          See all services <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="how-section" id="how-it-works" aria-labelledby="how-title">
        <p className="eyebrow">Simple from start to finish</p>
        <h2 id="how-title">How it works</h2>
        <div className="steps-grid">
          {steps.map(([number, title, copy]) => (
            <article className="step" key={number}>
              <span className="step-number">{number}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="account-callout" aria-labelledby="account-title">
        <div>
          <p className="eyebrow">A better way to care for your car</p>
          <h2 id="account-title">Why create an account?</h2>
          <ul>
            <li>Save your vehicle profile</li>
            <li>See your previous repairs</li>
            <li>Book faster next time</li>
          </ul>
        </div>
        <Link className="button button-primary" to="/signup">Create an account <span aria-hidden="true">→</span></Link>
      </section>

      <section className="trust-section" aria-labelledby="trust-title">
        <p className="eyebrow">Peace of mind included</p>
        <h2 id="trust-title">Why choose us</h2>
        <div className="trust-grid">
          <div><strong>Warranty on all repairs</strong><span>12-month warranty on parts and work.</span></div>
          <div><strong>Certified mechanics</strong><span>Experienced staff trained on all major brands.</span></div>
          <div><strong>Clear pricing</strong><span>You see the price before you book. No surprises.</span></div>
        </div>
      </section>

      <section className="find-section" id="find-us" aria-labelledby="find-title">
        <p className="eyebrow">Visit the garage</p>
        <h2 id="find-title">Find us</h2>
        <p className="find-address">{address}</p>
        <GarageMap address={address} />
      </section>
    </main>

  </div>
  );
};

export default Guest;
