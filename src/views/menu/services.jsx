import {formatPrice} from './booking.jsx';
import { services } from '../../data/services.js';
import './Services.css';
import { Link } from "react-router";
import { useState } from 'react';

/*
This is a services page. The page shows all available services, which can be filttered by search.
The page also can redirect to pages "Contact" and "Booking" by buttons.
*/

const Services = () => {
    // Stores the search query entered by user
    const [searchQuery, setSearchQuery] = useState('');

    // Keeps active services whose name or description matches the search query
    const filteredServices = services.filter((service) => {
        // TODO: Connect the services to the backend and database
        const isActive =
            service.is_active === undefined ||
            service.is_active === true ||
            service.is_active === 1;
        const query = searchQuery.trim().toLocaleLowerCase();
        const matchesSearch = `${service.name} ${service.description || ''}`.toLocaleLowerCase().includes(query);

        return isActive && matchesSearch;
    });

    return (
    <main className="services-page">
        <section className="services-section" aria-labelledby="services-heading">
            <div className="services-section-heading">
                <div>
                    <h1 className="services-eyebrow">Our services</h1>
                    <p>Choose the service your car needs. See the price and estimated duration below.</p>
                    <h2 className="services-heading">Available services</h2>
                    <label className="services-search">
                        {/* Lets the user filter services by name or description */}
                        <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search by name or description" />
                    </label>
                </div>

                {/* Shows how many services match the current search */}
                <span className="services-count">
                    {filteredServices.length}{' '}
                    {filteredServices.length === 1 ? 'service' : 'services'}
                </span>
            </div>

            <div className="services-table-wrapper">
                <table className="services-table">
                    <thead>
                    <tr>
                        <th scope="col">Service</th>
                        <th scope="col">Description</th>
                        <th scope="col">Duration</th>
                        <th scope="col">Price</th>
                        <th scope="col">
                            <span className="visually-hidden">Book</span>
                        </th>
                    </tr>
                    </thead>

                    <tbody>
                    {/* If there are matching services, show each one as a row in the table */}
                    {filteredServices.length > 0 ? (
                        filteredServices.map((service) => (
                            <tr key={service.id}>
                                <th scope="row" className="service-name">{service.name}</th>
                                <td className="service-description">{service.description || "Details available on request"}</td>
                                <td>{service.duration_minutes} min</td>
                                <td className="service-price">{formatPrice(service.price_cents)}</td>
                                <td>
                                    <Link className="service-book-button" to="/booking">
                                        Book
                                    </Link>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            {/* Shows a message when no services are available on display */}
                            <td className="services-empty" colSpan="5">
                                {searchQuery.trim()
                                    ? 'No services match your search.'
                                    : 'No services are available right now.'}
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <p className="services-note">
                The listed duration is an estimate. Contact us if you have questions.
            </p>
            <p><Link className="service-contact-button" to="/contact">Contact us</Link></p>
        </section>
    </main>
    );
};

export default Services;
