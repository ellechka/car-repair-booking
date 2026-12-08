import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import menuIcon from '../../assets/svg_icons/menu-svgrepo-com.svg';
import homeIcon from '../../assets/svg_icons/home-svgrepo-com.svg';
import carIcon from '../../assets/svg_icons/car-svgrepo-com.svg';
import faqIcon from '../../assets/svg_icons/faq-svgrepo-com.svg';
import contactUsIcon from '../../assets/svg_icons/contact-svgrepo-com.svg';
import userIcon from '../../assets/svg_icons/user-svgrepo-com.svg';

import './MenuDrawer.css';

const ITEMS = [
  { label: 'Home', icon: homeIcon, to: '/' },
  { label: 'Services', icon: carIcon, to: '/services' },
  { label: 'FAQ', icon: faqIcon, to: '/faq' },
  { label: 'Contact', icon: contactUsIcon, to: '/contact' },
];

const MenuDrawer = ({ isAuthenticated, userRole, onLogout }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={`menu-toggle${open ? ' is-open' : ''}`}
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="site-menu"
        tabIndex={open ? -1 : 0}
        onClick={() => setOpen(true)}
      >
        <img src={menuIcon} alt="" />
      </button>

      <div
        className={`menu-backdrop${open ? ' is-open' : ''}`}
        onClick={() => setOpen(false)}
      />

      <nav
        id="site-menu"
        className={`menu-drawer${open ? ' is-open' : ''}`}
        aria-hidden={!open}
      >
        <button
          type="button"
          className="menu-close"
          aria-label="Close menu"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
        >
          ×
        </button>
        <ul>
          {[
            ...(isAuthenticated && ['employee', 'admin'].includes(userRole)
              ? [{ label: 'Employee page', icon: carIcon, to: '/employee' }]
              : []),
            ...(isAuthenticated && userRole === 'admin'
              ? [{ label: 'Admin page', icon: userIcon, to: '/admin' }]
              : []),
            ...ITEMS,
          ].map(({ label, icon, to }) => (
            <li key={label}>
              <button
                type="button"
                className="menu-link"
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  navigate(to);
                  setOpen(false);
                }}
              >
                <img className="menu-item-icon" src={icon} alt="" />
                <span>{label}</span>
              </button>
            </li>
          ))}
          {isAuthenticated && (
            <li>
              <button
                type="button"
                className="menu-link"
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
              >
                <img className="menu-item-icon" src={userIcon} alt="" />
                <span>Log out</span>
              </button>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
};

export default MenuDrawer;
