# Car Repair Booking

Web application for booking auto repair shop services online.

Customers get a quick & simple way to choose and book any repair or service for their vehicle,
and the owners and employees of the auto repair shop get an easy way to see the upcoming tasks, and plan their work.

## Target audience

The main target audience is the motor vehicle owners, who would like to have they transport served.
This includes planned services such as oil or tire change, and services related to fixing urgent unexpected problems.

## Application functionality
### Customers
- See the auto repair shop location on the map
- See the list of available services
- Book any service for any given date and time (except the Finnish bank holidays)
- See the status of their booking (awaiting processing/in process/done)
- Store information about multiple different vehicles for easier checkout
- Send questions and inquires
- Manage their account

### Employees and owners of the auto repair shop
- Manage the list of services provided
- See and manage the list of past and upcoming bookings in a very convenient kanban-like way
- See all the incoming inquires and messages sent by customers

## How to run the app

The application is implemented in JavaScript.
Frontend is using React and backend via Express.js. MariaDB is used as a SQL database.

### Development

#### Backend
1. Go to the `./backend` directory
2. Start MariaDB instance and run the initialization SQL scripts (can be found in the `./backend/database` directory)
3. Copy `.env.example` to `.env` and fill in the database credentials and `JWT_SECRET`
4. Install the dependencies by running `npm install`
5. Run the backend using the `npm run dev` command

#### Frontend

1. Go to the project root directory
2. Run `npm install` to install the dependencies
3. Make sure that the backend is running
4. Start the React frontend via `npm run dev` command

### Production

The `compose.yml` contains all the necessary Docker Compose configuration to run the project.

1. Copy `.env.example` to `.env` and update variables if necessary
2. Run `docker compose up --build --detach` to start the project in the background
3. Run the initialization SQL scripts (can be found in the `./backend/database` directory) inside the `mariadb` container, e.g.
   `docker compose exec -T mariadb mariadb -u root -p<DB_ROOT_PASSWORD> <DB_NAME> < backend/database/<script>.sql`

## Links
- [UI mockups]()

## Credits

- Frontpage garage picture: Photo by <a href="https://unsplash.com/@dextarstudio?utm_source=unsplash&amp;utm_medium=referral&amp;utm_content=creditCopyText">Dextar Studio</a> on <a href="https://unsplash.com/photos/mechanic-working-on-a-car-engine-in-a-workshop-XP8o9_Arwqg?utm_source=unsplash&amp;utm_medium=referral&amp;utm_content=creditCopyText">Unsplash</a>
