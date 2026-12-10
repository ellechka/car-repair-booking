# Car Repair Booking

Web application for booking auto repair shop services online.

Customers get a quick & simple way to choose and book any repair or service for their vehicle,
and the owners and employees of the auto repair shop get an easy way to see the upcoming tasks, and plan their work.

## Target audience

The main target audience is the motor vehicle owners, who would like to have their vehicles served.
This includes planned services such as oil or tire change, and services related to fixing urgent unexpected problems.

## Application functionality
### Customers
- See the auto repair shop location on the map
- See the list of available services
- Book any service for any given date and time (except the Finnish bank holidays)
- Book several services at once using the cart
- See only the free time slots when choosing a time
- Book without an account, as a guest
- See the status of their booking (awaiting processing/in process/done)
- Store information about multiple different vehicles for easier checkout
- Send questions and custom inquiries
- Manage their account

### Employees and owners of the auto repair shop
- Manage the list of services provided
- See and manage the list of past and upcoming bookings in a very convenient kanban-like way
- See all the incoming inquiries and messages sent by customers

## How to run the app

The application is implemented in JavaScript.
Frontend is using React and backend via Express.js. MariaDB is used as a SQL database.

### Development

#### Backend
1. Go to the `./backend` directory
2. Start MariaDB instance and run the initialization SQL scripts found in the `./backend/database` directory in this order:
      1. "create_database.sql"
      2. "accounts.sql"
      3. "services.sql"
      4. "bookings.sql"
      5. "closed_days.sql"
4. Copy `.env.example` to `.env` and fill in the database credentials and `JWT_SECRET`
5. Install the dependencies by running `npm install`
6. Run the backend using the `npm run dev` command

#### Frontend

1. Go to the project root directory
2. Run `npm install` to install the dependencies
3. Make sure that the backend is running
4. Start the React frontend via `npm run dev` command
5. Download the font of website `npm i @fontsource/jost`
6. Download the language support library `npm install i18next react-i18next`

### Production

#### First-time setup
The `compose.yml` contains all the necessary Docker Compose configuration to run the project.

1. Copy `.env.example` to `.env` and update variables if necessary
2. Run `docker compose up --build --detach` to start the project in the background
3. Run the initialization SQL scripts (can be found in the `./backend/database` directory) inside the `mariadb` container, e.g.
   ```bash
   `docker compose exec -T mariadb mariadb -u root -p<DB_ROOT_PASSWORD> <DB_NAME> < backend/database/<script>.sql`
   ```

#### Creating the first admin
1. Register a normal account on the website, then change its role in the database:
      ```bash
      `docker compose exec mariadb mariadb -u root -p<DB_ROOT_PASSWORD> <DB_NAME> -e "UPDATE users SET role = 'admin' WHERE email = 'your@email.com';"`
      ```
3. Log out and log in again so the new role is in the token.

## Links
- [Livesite](https://carrepairshop.swedencentral.cloudapp.azure.com/)
- [API docs](https://carrepairshop.swedencentral.cloudapp.azure.com/api/docs/)
- [Database mockup](https://www.figma.com/design/D4mNlTe8lDc62NIjwrPNgs/database?node-id=2-30)
- [UI mockups](https://www.figma.com/design/Gt9FwIPth7OJsMIxGMu5iz/Autokorjaamo?node-id=0-1&t=NB6JBvL4e3GB7WpJ-1)
- [PowerPoint presentation](https://metropoliafi-my.sharepoint.com/:p:/g/personal/egortu_metropolia_fi/IQA1GlQxS3dNSJxH0ARLsgaIAWBHzeVlmCO0KO9WQ8s1SY4?e=ZF8kzS) (Only for Metropolia UAS accounts)
