const BookingsTab = () => {
    return (
        <section id="panel-bookings" role="tabpanel" aria-labelledby="tab-bookings">
            <h2>Bookings</h2>
            <article>
                <h3>Oil change</h3>
                <p>Vehicle: Toyota Corolla (ABC-123)</p>
                <p>Date: December 10, 2026</p>
                <p>Status: Scheduled</p>
            </article>

            <article>
                <h3>Brake inspection</h3>
                <p>Vehicle: Honda Civic (DEF-456)</p>
                <p>Date: November 20, 2026</p>
                <p>Status: Completed</p>
            </article>
        </section>
    );
};

export default BookingsTab;
