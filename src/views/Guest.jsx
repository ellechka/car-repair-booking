import {useEffect, useState} from 'react';
import {Link} from 'react-router';
import mechanicImage from '../assets/autokorjaamo-car-mechanic-employee.webp';
import heroImage from '../assets/guest-hero-blue-sedan.webp';
import carIcon from '../assets/svg_icons/car-svgrepo-com.svg';
import guaranteeIcon from '../assets/svg_icons/guarantee-svgrepo-com.svg';
import certificateIcon from '../assets/svg_icons/certificate-svgrepo-com(1).svg';
import priceIcon from '../assets/svg_icons/price-tag-svgrepo-com(1).svg';
import GarageMap from '../components/GarageMap';
import {useServices} from '../hooks/apiHooks';
import formatPrice from '../utils/formatPrice';
import './Guest.css';
import { useTranslation } from 'react-i18next';
const UPLOADS_URL = import.meta.env.VITE_AUTH_API.replace('/v1', '/uploads');

const address = 'Mannerheimintie 1, 00101 Helsinki, Finland';
const scrollToPageTop = () => window.scrollTo(0, 0);

const Guest = () => {
  const {t} = useTranslation();
  const {services} = useServices();
  const steps = [
    [
      '1',
      t('guest-page.how-section-step-1-title'),
      t('guest-page.how-section-step-1-subtitle'),
    ],
    [
      '2',
      t('guest-page.how-section-step-2-title'),
      t('guest-page.how-section-step-2-subtitle'),
    ],
    [
      '3',
      t('guest-page.how-section-step-3-title'),
      t('guest-page.how-section-step-3-subtitle'),
    ],
  ];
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
    <section className="guest-page">
      <section className="guest-hero">
        <img
          className="guest-hero__bg"
          src={heroImage}
          alt=""
          fetchPriority="high"
          decoding="async"
        />
        <div className="guest-hero-copy">
          <h1>{t('guest-page.hero-title')}</h1>
          <p>
            {t('guest-page.hero-subtitle')}
          </p>
          <Link className="button" onClick={scrollToPageTop} to="/services">
            {t('guest-page.hero-button')}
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
            <h2 className="eyebrow">{t('guest-page.repair-section-title')}</h2>
            <p className="repair-section-subtitle">
              {t('guest-page.repair-section-subtitle')}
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
                        {t('guest-page.repair-section-book-btn')}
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
                {t('guest-page.repair-section-services-btn')} <span aria-hidden="true">→</span>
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

      <section className="how-section" id="how-it-works" aria-labelledby="how-title">
        <h2 id="how-title">{t('guest-page.how-section-title')}</h2>
        <p className="repair-section-subtitle reveal">{t('guest-page.how-section-subtitle')}</p>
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
        <div className="account-callout-content reveal">
          <div className="account-callout-label">
            <img src={carIcon} alt="" />
            <span>{t("guest-page.account-callout-section-label")}</span>
          </div>
          <h2 id="account-title">{t("guest-page.account-callout-section-title")}</h2>
          <p className="account-callout-subtitle">{t("guest-page.account-callout-section-subtitle")}</p>
          <ul className="account-callout-benefits">
            <li>{t("guest-page.account-callout-section-benefits-1")}</li>
            <li>{t("guest-page.account-callout-section-benefits-2")}</li>
            <li>{t("guest-page.account-callout-section-benefits-3")}</li>
          </ul>
          <Link className="button account-callout-button" onClick={scrollToPageTop} to="/login">{t("guest-page.account-callout-section-register-btn")}</Link>
        </div>
        <img
          className="account-callout-image"
          src={mechanicImage}
          alt="Car mechanic working"
        />
      </section>

      <section className="trust-section" aria-labelledby="trust-title">
        <h2 className="reveal" id="trust-title">{t("guest-page.trust-section-title")}</h2>
        <p className="trust-subtitle reveal">{t("guest-page.trust-section-subtitle")}</p>
        <div className="trust-grid">
          <div className="trust-item reveal">
            <img src={guaranteeIcon} alt="" />
            <strong>{t("guest-page.trust-section-item-1-title")}</strong>
            <span>{t("guest-page.trust-section-item-1-subtitle")}</span>
          </div>
          <div className="trust-item reveal">
            <img src={certificateIcon} alt="" />
            <strong>{t("guest-page.trust-section-item-2-title")}</strong>
            <span>{t("guest-page.trust-section-item-2-subtitle")}.</span>
          </div>
          <div className="trust-item reveal">
            <img src={priceIcon} alt="" />
            <strong>{t("guest-page.trust-section-item-3-title")}</strong>
            <span>{t("guest-page.trust-section-item-3-subtitle")}</span>
          </div>
        </div>
        </section>

      <section className="help-section" aria-labelledby="help-title">
        <h2 id="help-title">{t("guest-page.help-section-part-1-title")}<span>{t("guest-page.help-section-part-2-title")}</span></h2>
        <p>{t("guest-page.help-section-subtitle")}</p>
        <div className="help-links">
          <Link className="help-link-card" onClick={scrollToPageTop} to="/contact">
            <strong>{t("guest-page.help-section-contact-link")}</strong>
            <span>{t("guest-page.help-section-contact-paragraph")}</span>
          </Link>
          <Link className="help-link-card" onClick={scrollToPageTop} to="/faq">
            <strong>{t("guest-page.help-section-faq-link")}</strong>
            <span>{t("guest-page.help-section-faq-paragraph")}</span>
          </Link>
        </div>
      </section>

      <section className="find-section" id="find-us" aria-labelledby="find-title">
        <GarageMap address={address} />
        <div className="find-details">
          <h2 id="find-title">{t("guest-page.find-section-title")}</h2>
          <p className="find-subtitle">{t("guest-page.find-section-subtitle")}</p>
          <p className="find-address">{t("guest-page.find-section-address")}<br />{t("guest-page.find-section-postcode")}<br />{t("guest-page.find-section-city-country")}</p>
        </div>
      </section>
    </main>
    </section>
  );
};

export default Guest;
