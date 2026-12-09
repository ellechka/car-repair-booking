import {useState} from 'react';
import {useNavigate} from 'react-router';
import {useAuth} from '../AuthContext';
import {useAuthentication, useUser} from '../hooks/apiHooks';
import {useTranslation} from 'react-i18next';
import './Login.css';

const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const LoginPage = () => {
  const {t} = useTranslation();
  const {setIsAuthenticated, setUserRole} = useAuth();
  const {postLogin} = useAuthentication();
  const {postUser} = useUser();
  const navigate = useNavigate();
  const [login, setLogin] = useState({email: '', password: ''});
  const [register, setRegister] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [loginErrors, setLoginErrors] = useState({});
  const [loginMessage, setLoginMessage] = useState('');
  const [registerErrors, setRegisterErrors] = useState({});
  const [registerMessage, setRegisterMessage] = useState('');

  function handleLoginChange(event) {
    const {name, value} = event.target;
    setLogin((current) => ({...current, [name]: value}));
    setLoginErrors((current) => ({...current, [name]: '', credentials: ''}));
    setLoginMessage('');
  }

  function handleRegisterChange(event) {
    const {name, value} = event.target;
    setRegister((current) => ({...current, [name]: value}));
    setRegisterErrors((current) => ({...current, [name]: ''}));
    setRegisterMessage('');
  }

  async function logIn(email, password) {
    const loginResult = await postLogin({email, password});
    setIsAuthenticated(true);
    setUserRole(loginResult.user.role);
    if (loginResult.user.role === 'admin') {
      navigate('/admin');
    } else if (loginResult.user.role === 'employee') {
      navigate('/employee');
    } else {
      navigate('/profile');
    }
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (!login.email.trim()) {
      nextErrors.email = t('login-page.validation-email');
    } else if (!regexEmail.test(login.email)) {
      nextErrors.email = t('login-page.validation-email-invalid');
    }

    if (!login.password) {
      nextErrors.password = t('login-page.validation-password');
    }

    setLoginErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      try {
        await logIn(login.email, login.password);
      } catch (error) {
        setLoginErrors({credentials: error.message});
        setLoginMessage('');
      }
    } else {
      setLoginMessage('');
    }
  }

  async function handleRegisterSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (!register.name.trim()) {
      nextErrors.name = t('login-page.validation-name');
    }

    if (!register.email.trim()) {
      nextErrors.email = t('login-page.validation-email');
    } else if (!regexEmail.test(register.email)) {
      nextErrors.email = t('login-page.validation-email-invalid');
    }

    if (!register.password) {
      nextErrors.password = t('login-page.validation-password');
    } else if (register.password.length < 8) {
      nextErrors.password = t('login-page.validation-password-length');
      // TODO: add password's rules if needed, e.g. password should have symbools
    }

    if (!register.confirmPassword) {
      nextErrors.confirmPassword = t('login-page.validation-confirm-password');
    } else if (register.password !== register.confirmPassword) {
      nextErrors.confirmPassword = t('login-page.validation-password-mismatch');
    }

    setRegisterErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      try {
        await postUser({
          name: register.name,
          email: register.email,
          phone: register.phone,
          password: register.password,
        });
        await logIn(register.email, register.password);
      } catch (error) {
        setRegisterMessage(error.message);
      }
    } else {
      setRegisterMessage('');
    }
  }

  return (
    <div className="guest-page">
      <main className="login-page">
        <div className="auth-panels">
          <section className="auth-column" aria-labelledby="login-title">
            <h1 id="login-title">{t('login-page.title')}</h1>
            <h2>{t('login-page.subtitle')}</h2>
            <div className="login-card">
              <form onSubmit={handleLoginSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="login-email">{t('login-page.email')}</label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={login.email}
                    placeholder={t('login-page.email-placeholder')}
                    onChange={handleLoginChange}
                    aria-invalid={Boolean(loginErrors.email)}
                  />
                  {loginErrors.email && (
                    <span className="field-error">{loginErrors.email}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="login-password">{t('login-page.password')}</label>
                  <input
                    id="login-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={login.password}
                    placeholder={t('login-page.password-placeholder')}
                    onChange={handleLoginChange}
                    aria-invalid={Boolean(loginErrors.password)}
                  />
                  {loginErrors.password && (
                    <span className="field-error">{loginErrors.password}</span>
                  )}
                </div>

                <button className="submit-button" type="submit">
                  {t('login-page.submit')}
                </button>

                {loginMessage && (
                  <p className="form-message" role="status">
                    {loginMessage}
                  </p>
                )}
                {loginErrors.credentials && (
                  <p className="field-error" role="alert">
                    {loginErrors.credentials}
                  </p>
                )}
              </form>
            </div>
          </section>

          <section className="auth-column" aria-labelledby="register-title">
            <h1 id="register-title">{t('login-page.register-title')}</h1>
            <h2>{t('login-page.register-subtitle')}</h2>

            <div className="login-card">
              <form onSubmit={handleRegisterSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="register-name">{t('login-page.full-name')}</label>
                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={register.name}
                    placeholder={t('login-page.name-placeholder')}
                    onChange={handleRegisterChange}
                    aria-invalid={Boolean(registerErrors.name)}
                  />
                  {registerErrors.name && (
                    <span className="field-error">{registerErrors.name}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="register-email">{t('login-page.email')}</label>
                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={register.email}
                    placeholder={t('login-page.email-placeholder')}
                    onChange={handleRegisterChange}
                    aria-invalid={Boolean(registerErrors.email)}
                  />
                  {registerErrors.email && (
                    <span className="field-error">{registerErrors.email}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="register-phone">{t('login-page.phone-optional')}</label>
                  <input
                    id="register-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={register.phone}
                    placeholder={t('login-page.phone-placeholder')}
                    onChange={handleRegisterChange}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="register-password">{t('login-page.password')}</label>
                  <input
                    id="register-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={register.password}
                    placeholder={t('login-page.password-placeholder')}
                    onChange={handleRegisterChange}
                    aria-invalid={Boolean(registerErrors.password)}
                  />
                  {registerErrors.password && (
                    <span className="field-error">
                      {registerErrors.password}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="register-confirm-password">
                    {t('login-page.confirm-password')}
                  </label>
                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={register.confirmPassword}
                    placeholder={t('login-page.password-placeholder')}
                    onChange={handleRegisterChange}
                    aria-invalid={Boolean(registerErrors.confirmPassword)}
                  />
                  {registerErrors.confirmPassword && (
                    <span className="field-error">
                      {registerErrors.confirmPassword}
                    </span>
                  )}
                </div>

                <button className="submit-button" type="submit">
                  {t('login-page.register-submit')}
                </button>

                {registerMessage && (
                  <p className="form-message" role="status">
                    {registerMessage}
                  </p>
                )}
              </form>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
