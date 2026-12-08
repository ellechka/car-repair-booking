import {BrowserRouter, Navigate, Route, Routes} from 'react-router';
import {useState, useEffect} from 'react';
import {AuthContext} from './AuthContext';
import {useUser} from './hooks/apiHooks';
import CartProvider from './CartProvider';
import Employee from './views/Employee';
import Admin from './views/Admin';
import Layout from './components/Layout';
import Profile from './views/Profile';
import Guest from './views/Guest';
import LoginPage from './views/LoginPage';
import Booking from './views/menu/booking';
import Services from './views/menu/services';
import Shop from './views/menu/shop';
import FAQ from './views/menu/faq';
import Contact from './views/menu/contact';
import Cart from './views/Cart';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  // Nothing to check if there is no saved token
  const [authChecked, setAuthChecked] = useState(
    !localStorage.getItem('token')
  );
  const {getUserByToken} = useUser();

  // Restore the login from the saved token after a page refresh
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    getUserByToken(token)
      .then((user) => {
        setIsAuthenticated(true);
        setUserRole(user.role);
      })
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setAuthChecked(true));
  }, [getUserByToken]);

  // Wait for the check so protected routes don't redirect to /login too early
  if (!authChecked) return null;

  return (
    <BrowserRouter>
      <AuthContext.Provider
        value={{isAuthenticated, setIsAuthenticated, userRole, setUserRole}}
      >
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Guest />} />
              <Route path="/guest" element={<Guest />} />
              <Route path="/home" element={<Guest />} />
              <Route path="/cart" element={<Cart />} />
              <Route
                path="/profile"
                element={
                  isAuthenticated ? (
                    <Profile />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
              <Route
                path="/employee"
                element={
                  isAuthenticated &&
                  ['employee', 'admin'].includes(userRole) ? (
                    <Employee />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
              <Route
                path="/admin"
                element={
                  isAuthenticated && userRole === 'admin' ? (
                    <Admin />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/booking" element={<Booking />} />
              <Route path="/services" element={<Services />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/contact" element={<Contact />} />
            </Route>
          </Routes>
        </CartProvider>
      </AuthContext.Provider>
    </BrowserRouter>
  );
};
export default App;
