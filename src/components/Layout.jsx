import {Link, Outlet, useLocation, useNavigate} from 'react-router';
import {useAuth} from '../AuthContext';
import {useCart} from '../CartContext';
import {useBackToTop} from '../hooks/apiHooks';
import logo from '../assets/autokorjaamo_logo_header.webp';
import cartIcon from '../assets/svg_icons/cart-large-minimalistic-svgrepo-com.svg';
import userIcon from '../assets/svg_icons/user-svgrepo-com.svg';
import arrowUpIcon from '../assets/svg_icons/arrow-up-square-svgrepo-com.svg';
import linkedinIcon from '../assets/svg_icons/linkedin-svgrepo-com.svg';
import instagramIcon from '../assets/svg_icons/instagram-svgrepo-com.svg';
import homeIcon from '../assets/svg_icons/home-icon.svg';
import wrenchIcon from '../assets/svg_icons/wrench-icon.svg';
import faqIcon from '../assets/svg_icons/faq-icon.svg';
import contactIcon from '../assets/svg_icons/phone-icon.svg';
import employeeIcon from '../assets/svg_icons/employee-icon.svg';
import adminIcon from '../assets/svg_icons/admin-icon.svg';
import MenuDrawer from './MenuDrawer/MenuDrawer';
import { useTranslation } from 'react-i18next';
import './Layout.css';

export default function Layout() {
  const {pathname} = useLocation();
  const navigate = useNavigate();
  const {isAuthenticated, setIsAuthenticated, userRole, setUserRole} =
    useAuth();
  const {items} = useCart();
  const isEmployeePage = pathname === '/employee';
  const {isVisible: showBackToTop, scrollToTop} = useBackToTop();
  const { t, i18n } = useTranslation();
  const currentLanguage = i18n.resolvedLanguage;

  function handleLogout() {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUserRole(null);
    navigate('/');
  }

  return (
    <div className={`site-layout${isEmployeePage ? ' employee-layout' : ''}`}>
      <div className="scroll-progress" aria-hidden="true" />
      <header className="site-nav">
        <div className="site-brand-group">
          <Link className="site-brand" to="/" aria-label="Autokorjaamo home">
            <img src={logo} alt="Autokorjaamo" />
          </Link>
          <button
            className="site-language-link"
            type="button"
            onClick={() => i18n.changeLanguage(currentLanguage === 'en' ? 'fi' : 'en')}
            aria-label={currentLanguage === 'en' ? 'Suomeksi' : 'In English'}
          >
            {currentLanguage === 'en' ? 'Suomeksi' : 'In English'}
          </button>
        </div>
        <nav className="site-page-nav" aria-label="Main navigation">
          <Link to="/">
            <img src={homeIcon} alt="" />
            {t('navigation.home')}
          </Link>
          <Link to="/services">
            <img src={wrenchIcon} alt="" />
            {t('navigation.services')}
          </Link>
          <Link to="/faq">
            <img src={faqIcon} alt="" />
            {t('navigation.faq')}
          </Link>
          <Link to="/contact">
            <img src={contactIcon} alt="" />
            {t('navigation.contact')}
          </Link>
          {isAuthenticated && ['employee', 'admin'].includes(userRole) && (
            <Link to="/employee"><img src={employeeIcon} alt="" />{t('navigation.employee')}</Link>
          )}
          {isAuthenticated && userRole === 'admin' && (
            <Link to="/admin"><img src={adminIcon} alt="" />{t('navigation.admin')}</Link>
          )}
        </nav>
        <div className="site-right-nav">
          <Link
            className={
              items.length > 0 ? 'site-cart-link has-items' : 'site-cart-link'
            }
            key={items.length}
            to="/cart"
            aria-label={`Cart (${items.length})`}
          >
            <img src={cartIcon} alt="" />
            <span>{items.length}</span>
          </Link>
          {isAuthenticated && (
            <Link
              className="site-profile-link"
              to="/profile"
              aria-label="Profile"
            >
              <img src={userIcon} alt="" />
            </Link>
          )}
          <nav
            className={`site-account-nav${isAuthenticated ? ' is-authenticated' : ''}`}
            aria-label="Account navigation"
          >
            {isAuthenticated ? (
              <button type="button" onClick={handleLogout}>
                  {t('navigation.logout')}
              </button>
            ) : (
              <Link className="site-login-link" to="/login">
                  {t('navigation.login')}
              </Link>
            )}
          </nav>
          <div className="site-mobile-menu">
            <MenuDrawer
              isAuthenticated={isAuthenticated}
              userRole={userRole}
              onLogout={handleLogout}
            />
          </div>
        </div>
      </header>
      <div
        className={`site-content${isEmployeePage ? ' employee-content' : ''}`}
      >
        <Outlet />
      </div>
      {!isEmployeePage && (
        <footer className="site-footer">
          <div className="footer-brand">
            <Link to="/" aria-label="Autokorjaamo home">
              <img src={logo} alt="Autokorjaamo" />
            </Link>
            <span>Autokorjaamo</span>
          </div>
          <div className="footer-social">
            <h2>{t('footer.follow')}</h2>
            <div>
              <span>
                <img src={linkedinIcon} alt="LinkedIn" />
              </span>
              <span>
                <img src={instagramIcon} alt="Instagram" />
              </span>
            </div>
          </div>
          <div className="footer-terms">
            <h2>{t('footer.legal')}</h2>
            <span>{t('footer.privacy-policy')}</span>
            <span>{t('footer.terms')}</span>
          </div>
          <div className="footer-links">
            <h2>Links</h2>
            <div>
              <nav aria-label="Footer navigation">
                <Link to="/">{t('navigation.home')}</Link>
                <Link to="/services">{t('navigation.services')}</Link>
                <Link to="/faq">{t('navigation.faq')}</Link>
                <Link to="/contact">{t('navigation.contact')}</Link>
                <Link to="/cart">{t('navigation.cart')}</Link>
              </nav>
              <Link to={isAuthenticated ? '/profile' : '/login'}>
                {isAuthenticated ? `${t('navigation.profile')}` : `${t('navigation.login')}`}
              </Link>
            </div>
          </div>
        </footer>
      )}
      {showBackToTop && (
        <button
          aria-label="Back to top"
          className="back-to-top"
          onClick={scrollToTop}
          type="button"
        >
          <img src={arrowUpIcon} alt="" />
        </button>
      )}
    </div>
  );
}
