# UCU Lost and Found

A web app for reporting and claiming lost and found items on the UCU campus.

## Requirements

- Node.js
- MySQL

## Database setup

1. Create the database:

   ```sql
   CREATE DATABASE ucu_lost_found;
   ```

2. Create the tables (`users`, `items`, `claims`) using the schema in `database/schema.sql`.

## Backend setup

1. Go to the backend folder and install packages:

   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file in the backend folder:

   ```
   PORT=5000
   CLIENT_URL=http://localhost:5173
   JWT_SECRET=replace_with_a_long_random_text
   DB_HOST=localhost
   DB_USER=your_mysql_user
   DB_PASSWORD=your_mysql_password
   DB_NAME=ucu_lost_found
   ```

3. Start the server:

   ```bash
   node server.js
   ```

## Frontend setup

1. Go to the frontend folder and install packages:

   ```bash
   cd frontend
   npm install
   ```

2. Create a `.env` file in the frontend folder:

   ```
   VITE_API_URL=http://localhost:5000/api
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.

## Creating an admin account

Register normally, then run this in MySQL:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';
```