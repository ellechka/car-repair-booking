import {useEffect, useState} from 'react';
import {Link} from 'react-router';
import mechanicImage from '../assets/autokorjaamo-car-mechanic-employee.webp';
import carIcon from '../assets/svg_icons/car-svgrepo-com.svg';
import guaranteeIcon from '../assets/svg_icons/guarantee-svgrepo-com.svg';
import certificateIcon from '../assets/svg_icons/certificate-svgrepo-com(1).svg';
import priceIcon from '../assets/svg_icons/price-tag-svgrepo-com(1).svg';
import GarageMap from '../components/GarageMap';
import {useServices} from '../hooks/apiHooks';
import formatPrice from '../utils/formatPrice';
import './Guest.css';
const UPLOADS_URL = import.meta.env.VITE_AUTH_API.replace('/v1', '/uploads');

const address = 'Mannerheimintie 1, 00101 Helsinki, Finland';
const scrollToPageTop = () => window.scrollTo(0, 0);

const steps = [
  [
    '1',
    'Choose a repair',
    'Browse the repairs and services, then pick what your car needs.',
  ],
  [
    '2',
    'Pick a time',
    'Choose a free slot that suits you and confirm the booking.',
  ],
  [
    '3',
    'Bring your car',
    'Drop off your car. You can follow the repair status online.',
  ],
];

const Guest = () => {
  const {services} = useServices();
  const [servicePage, setServicePage] = useState(0);
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia('(max-width: 650px)').matches
  );
  const servicesPerPage = isMobile ? 1 : 3;
  const featuredServices = services.slice(0, 6);
  const servicePageCount = Math.ceil(featuredServices.length / servicesPerPage);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 650px)');
    const updateIsMobile = (event) => {
      setIsMobile(event.matches);
      setServicePage(0);
    };

    mediaQuery.addEventListener('change', updateIsMobile);
    return () => mediaQuery.removeEventListener('change', updateIsMobile);
  }, []);

  return (
    <div className="guest-page">
      <section className="guest-hero">
        <img
          className="guest-hero__bg"
          src="/src/assets/guest-hero-blue-sedan.webp"
          alt=""
          fetchPriority="high"
          decoding="async"
        />
        <div className="guest-hero-copy">
          <h1>Quality Car Service - Just a Click Away</h1>
          <p>
            Pick a repair, choose a time and bring your car in. Prices shown
            upfront.
          </p>
          <Link className="button" onClick={scrollToPageTop} to="/services">
            See all services
          </Link>
        </div>
      </section>
      <main>
        <section
          className="repair-section"
          id="repairs"
          aria-labelledby="repairs-title"
        >
          <div>
            <h2 className="eyebrow">Our services</h2>
            <p className="repair-section-subtitle">
              Explore our services and choose your one
            </p>
          </div>
          <div className="repair-carousel">
            {servicePageCount > 1 && (
              <button
                aria-label="Show previous services"
                className="repair-carousel-arrow"
                disabled={servicePage === 0}
                onClick={() => setServicePage((page) => page - 1)}
                type="button"
              >
                ‹
              </button>
            )}
            <div className="repair-carousel-content">
              <div className="repair-carousel-viewport">
                <div className="repair-grid" style={{'--page': servicePage}}>
                  {featuredServices.map((service, index) => (
                    <article
                      className={
                        Math.floor(index / 3) === servicePage
                          ? 'repair-card'
                          : 'repair-card is-offpage'
                      }
                      key={service.id}
                    >
                      {service.image ? (
                        <img
                          className="repair-card-image"
                          src={`${UPLOADS_URL}/${service.image}`}
                          alt={service.name}
                        />
                      ) : (
                        <div className="repair-card-image" aria-hidden="true" />
                      )}
                      <h3>{service.name}</h3>
                      <div className="repair-card-details">
                        <p>{formatPrice(service.price_cents)}</p>
                        <small>approx. {service.duration_minutes} min</small>
                      </div>
                      <Link
                        className="repair-card-button"
                        onClick={scrollToPageTop}
                        to="/booking"
                        state={{service}}
                      >
                        Book now
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
              <Link
                className="button see-all-services"
                onClick={scrollToPageTop}
                to="/services"
              >
                See all services <span aria-hidden="true">→</span>
              </Link>
            </div>
            {servicePageCount > 1 && (
              <button
                aria-label="Show next services"
                className="repair-carousel-arrow"
                disabled={servicePage === servicePageCount - 1}
                onClick={() => setServicePage((page) => page + 1)}
                type="button"
              >
                ›
              </button>
            )}
          </div>
        </section>

        <section
          className="how-section"
          id="how-it-works"
          aria-labelledby="how-title"
        >
          <h2 id="how-title">How it works</h2>
          <p className="repair-section-subtitle reveal">Simple from start to finish</p>
          <div className="steps-grid">
            {steps.map(([number, title, copy]) => (
              <article className="step reveal" key={number}>
                <span className="step-number">{number}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="account-callout" aria-labelledby="account-title">
          <div className="account-callout-content reveal" >
            <div className="account-callout-label">
              <img src={carIcon} alt="" />
              <span>Free account</span>
            </div>
            <h2 id="account-title">Ready to make Car Care easier?</h2>
            <p className="account-callout-subtitle">
              A better way to care for your car
            </p>
            <ul className="account-callout-benefits">
              <li>Save your vehicle profile</li>
              <li>See your previous repairs</li>
              <li>Book faster next time</li>
            </ul>
            <Link
              className="button account-callout-button"
              onClick={scrollToPageTop}
              to="/login"
            >
              Create account
            </Link>
          </div>
          <img
            className="account-callout-image"
            src={mechanicImage}
            alt="Mechanic working on a car"
          />
        </section>

        <section className="trust-section" aria-labelledby="trust-title">
          <h2 id="trust-title reveal" >Why choose us</h2>
          <p className="trust-subtitle reveal">Peace of mind included</p>
          <div className="trust-grid">
            <div className="trust-item reveal">
              <img src={guaranteeIcon} alt="" />
              <strong>Warranty on all repairs</strong>
              <span>12-month warranty on parts and work.</span>
            </div>
            <div className="trust-item reveal">
              <img src={certificateIcon} alt="" />
              <strong>Certified mechanics</strong>
              <span>Experienced staff trained on all major brands.</span>
            </div>
            <div className="trust-item reveal">
              <img src={priceIcon} alt="" />
              <strong>Clear pricing</strong>
              <span>You see the price before you book. No surprises.</span>
            </div>
          </div>
        </section>

        <section className="help-section" aria-labelledby="help-title">
          <h2 id="help-title">
            Have questions? <span>We’re here to help!</span>
          </h2>
          <p>Can't find what you're looking for? Get in touch with our team.</p>
          <div className="help-links">
            <Link
              className="help-link-card reveal"
              onClick={scrollToPageTop}
              to="/contact"
            >
              <strong>Contact us</strong>
              <span>Send us your questions anytime.</span>
            </Link>
            <Link
              className="help-link-card reveal"
              onClick={scrollToPageTop}
              to="/faq"
            >
              <strong>FAQ</strong>
              <span>Find answers to common questions.</span>
            </Link>
          </div>
        </section>

        <section
          className="find-section"
          id="find-us"
          aria-labelledby="find-title"
        >
          <GarageMap address={address} />
          <div className="find-details">
            <h2 id="find-title">Find us</h2>
            <p className="find-subtitle">Visit garage</p>
            <p className="find-address">
              Mannerheimintie 1,
              <br />
              00101,
              <br />
              Helsinki, Finland
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Guest;
