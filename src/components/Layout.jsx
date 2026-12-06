import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "../AuthContext";
import {useCart} from "../CartContext";
import logo from "../assets/autokorjaamo_logo_header_120px.png";
import cartIcon from "../assets/svg_icons/cart-large-minimalistic-svgrepo-com.svg";
import "./Layout.css";

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, setIsAuthenticated, userRole, setUserRole } = useAuth();
  const { items } = useCart();
  const isEmployeePage = pathname === "/employee";

  function handleLogout() {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    setUserRole(null);
    navigate("/");
  }

  return (
    <div className={`site-layout${isEmployeePage ? " employee-layout" : ""}`}>
      <header className="site-nav">
        <Link className="site-brand" to="/" aria-label="Autokorjaamo home">
          <img src={logo} alt="Autokorjaamo" />
        </Link>
        {!isEmployeePage && (
          <nav className="site-page-nav" aria-label="Main navigation">
            <Link to="/">Home</Link>
            <Link to="/services">Services</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/contact">Contact</Link>
            {isAuthenticated && ["employee", "admin"].includes(userRole) && <Link to="/employee">Employee page</Link>}
            {isAuthenticated && <Link to="/profile">Profile</Link>}
          </nav>
        )}
        <div className="site-right-nav">
          <Link className="site-cart-link" to="/cart" aria-label={`Cart (${items.length})`}>
            <img src={cartIcon} alt="" />
            <span>{items.length}</span>
          </Link>
          <nav className="site-account-nav" aria-label="Account navigation">
            {isAuthenticated ? (
              <button type="button" onClick={handleLogout}>Log out</button>
            ) : (
              <Link className="site-login-link" to="/login">Log in/Register</Link>
            )}
          </nav>
        </div>
      </header>
      <div className={`site-content${isEmployeePage ? " employee-content" : ""}`}>
        <Outlet />
      </div>
      {!isEmployeePage && (
        <footer className="site-footer">
          <div>
            <strong>Autokorjaamo</strong>
            <span>Address, Phone, email@example.com</span>
          </div>
          <div>
            <span>Opening hours: Mon–Sat 8–20</span>
            <span>Closed on holidays and Sundays</span>
            <span>© 2026 Autokorjaamo</span>
          </div>
        </footer>
      )}
    </div>
  );
}
