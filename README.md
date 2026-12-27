1. Prerequisites
Make sure WAMP / MySQL is running on port 3306.

2. Install Dependencies (First-time setup)
If node_modules are not yet installed:
bash
npm --prefix server install
npm --prefix client install

3. Initialize the Database
Creates the pharmago_db schema and seeds initial data from initDb.js & table.sql:
bash
npm run init:db

4. Start the Backend Server (Port 5000)
In a terminal at the root folder, run:

bash
npm run server:dev
(Or npm run server to run without watch mode)

5. Start the Frontend Client (Port 5173)
In a second terminal at the root folder, run:

bash
npm run client


6. Default Accounts (Seeded by initDb.js)
- Pharmacist / Admin (`role: admin`):
  - Email: `pharma@gmail.com`
  - Password: `123456`
- Customer (`role: customer`):
  - Email: `zahraa@gmail.com`
  - Password: `123456`
