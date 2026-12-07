import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../AuthContext";
import { useAuthentication, useUser } from "../hooks/apiHooks";
import "./Login.css";

const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const LoginPage = () => {
    const { setIsAuthenticated, setUserRole } = useAuth();
    const { postLogin } = useAuthentication();
    const { postUser } = useUser();
    const navigate = useNavigate();
    const [login, setLogin] = useState({ email: "", password: "" });
    const [register, setRegister] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    })

    const [loginErrors, setLoginErrors] = useState({});
    const [loginMessage, setLoginMessage] = useState("");
    const [registerErrors, setRegisterErrors] = useState({});
    const [registerMessage, setRegisterMessage] = useState("");

    function handleLoginChange(event) {
        const { name, value } = event.target;
        setLogin((current) => ({ ...current, [name]: value }));
        setLoginErrors((current) => ({ ...current, [name]: "", credentials: "" }));
        setLoginMessage("");
    }

    function handleRegisterChange(event) {
        const { name, value } = event.target;
        setRegister((current) => ({ ...current, [name]: value }));
        setRegisterErrors((current) => ({ ...current, [name]: "" }));
        setRegisterMessage("");
    }

    async function logIn(email, password) {
        const loginResult = await postLogin({ email, password });
        setIsAuthenticated(true);
        setUserRole(loginResult.user.role);
        if (loginResult.user.role === "admin") {
            navigate("/admin");
        } else if (loginResult.user.role === "employee") {
            navigate("/employee");
        } else {
            navigate("/profile");
        }
    }

    async function handleLoginSubmit(event) {
        event.preventDefault();

        const nextErrors = {};

        if (!login.email.trim()) {
            nextErrors.email = "Please enter an email";
        } else if (!regexEmail.test(login.email)) {
            nextErrors.email = "Please enter a correct email";
        }

        if (!login.password) {
            nextErrors.password = "Enter a password";
        }

        setLoginErrors(nextErrors);
        if (Object.keys(nextErrors).length === 0) {
            try {
                await logIn(login.email, login.password);
            } catch (error) {
                setLoginErrors({ credentials: error.message });
                setLoginMessage("");
            }
        } else {
            setLoginMessage("");
        }
    }

    async function handleRegisterSubmit(event) {
        event.preventDefault();

        const nextErrors = {};

        if (!register.name.trim()) {
            nextErrors.name = "Please enter your name";
        }

        if (!register.email.trim()) {
            nextErrors.email = "Please enter your email";
        } else if (!regexEmail.test(register.email)) {
            nextErrors.email = "Please enter a correct email";
        }

        if (!register.password) {
            nextErrors.password = "Please enter a password";
        } else if (register.password.length < 8) {
            nextErrors.password = "Your password should contain min. 8 symbols";
            // TODO: add password's rules if needed, e.g. password should have symbools
        }

        if (!register.confirmPassword) {
            nextErrors.confirmPassword = "Please enter a password again";
        } else if (register.password !== register.confirmPassword) {
            nextErrors.confirmPassword = "Passwords don't match each other";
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
            setRegisterMessage("");
        }
    }

    return (
        <div className="guest-page">
            <main className="login-page">
                <div className="auth-panels">
                    <section className="auth-column" aria-labelledby="login-title">
                        <h1 id="login-title">Log in</h1>
                        <h2>Customers and employees log in here.</h2>
                        <div className="login-card">
                            <form onSubmit={handleLoginSubmit} noValidate>
                                <div className="form-field">
                                    <label htmlFor="login-email">Email</label>
                                    <input id="login-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        value={login.email}
                                           placeholder="name@example.com"
                                        onChange={handleLoginChange}
                                        aria-invalid={Boolean(loginErrors.email)} />
                                    {loginErrors.email && (
                                        <span className="field-error">{loginErrors.email}</span>
                                    )}
                                </div>

                                <div className="form-field">
                                    <label htmlFor="login-password">Password</label>
                                    <input id="login-password"
                                        name="password"
                                        type="password"
                                        autoComplete="current-password"
                                        value={login.password}
                                           placeholder="example-password"
                                        onChange={handleLoginChange}
                                        aria-invalid={Boolean(loginErrors.password)} />
                                    {loginErrors.password && (
                                        <span className="field-error">{loginErrors.password}</span>
                                    )}
                                </div>

                                <button className="submit-button" type="submit">Login</button>

                                {loginMessage && (
                                    <p className="form-message" role="status">{loginMessage}</p>
                                )}
                                {loginErrors.credentials && (
                                    <p className="field-error" role="alert">{loginErrors.credentials}</p>
                                )}
                            </form>
                        </div>
                    </section>

                    <section className="auth-column" aria-labelledby="register-title">
                        <h1 id="register-title">Create an account</h1>
                        <h2>New customer? Register to book repairs and see your repair history.</h2>

                        <div className="login-card">
                          <form onSubmit={handleRegisterSubmit} noValidate>
                            <div className="form-field">
                                <label htmlFor="register-name">Full name</label>
                                <input
                                    id="register-name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    value={register.name}
                                    placeholder="Your first and last names"
                                    onChange={handleRegisterChange}
                                    aria-invalid={Boolean(registerErrors.name)} />
                                {registerErrors.name && (
                                    <span className="field-error">{registerErrors.name}</span>)}
                            </div>

                            <div className="form-field">
                                <label htmlFor="register-email">Email</label>
                                <input
                                    id="register-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={register.email}
                                    placeholder="name@example.com"
                                    onChange={handleRegisterChange}
                                    aria-invalid={Boolean(registerErrors.email)} />
                                {registerErrors.email && (
                                    <span className="field-error">{registerErrors.email}</span>)}
                            </div>

                            <div className="form-field">
                                <label htmlFor="register-phone">Phone (optional)</label>
                                <input
                                    id="register-phone"
                                    name="phone"
                                    type="tel"
                                    autoComplete="tel"
                                    value={register.phone}
                                    placeholder="+358123456789"
                                    onChange={handleRegisterChange} />
                            </div>

                            <div className="form-field">
                                <label htmlFor="register-password">Password</label>
                                <input
                                    id="register-password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={register.password}
                                    placeholder="example-password"
                                    onChange={handleRegisterChange}
                                    aria-invalid={Boolean(registerErrors.password)} />
                                {registerErrors.password && (
                                    <span className="field-error">{registerErrors.password}</span>)}
                            </div>

                            <div className="form-field">
                                <label htmlFor="register-confirm-password">Confirm password</label>
                                <input
                                    id="register-confirm-password"
                                    name="confirmPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    value={register.confirmPassword}
                                    placeholder="example-password"
                                    onChange={handleRegisterChange}
                                    aria-invalid={Boolean(registerErrors.confirmPassword)} />
                                {registerErrors.confirmPassword && (
                                    <span className="field-error">{registerErrors.confirmPassword}</span>
                                )}
                            </div>

                            <button className="submit-button" type="submit">Register</button>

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
    )
}

export default LoginPage;
