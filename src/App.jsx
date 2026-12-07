import {BrowserRouter, Navigate, Route, Routes} from 'react-router';
import {useState, useEffect} from 'react';
import {useUser} from './hooks/apiHooks';
import {AuthContext} from './AuthContext';
import CartProvider from './CartProvider';
import Employee from './views/Employee';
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

  const {getUserByToken} = useUser();

  const [check, setCheck] = useState(() =>
    Boolean(localStorage.getItem('token'))
  );

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    getUserByToken(token)
      .then((user) => {
        setIsAuthenticated(true);
        setUserRole(user.role);
      })
      .catch(() => localStorage.removeItem('token')) // expired or invalid

      .finally(() => setCheck(false));
  }, [getUserByToken]);

  if (check) return <p>Checking authentication...</p>;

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
