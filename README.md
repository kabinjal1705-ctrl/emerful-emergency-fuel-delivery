# EMERFUL – Emergency Fuel Delivery System
MERN student project (React + Vite + Tailwind, Express, MongoDB, JWT + bcryptjs). All fuel orders and deliveries are **simulated**. Real fuel delivery needs authorized suppliers, licensed vehicles and compliance with safety regulations.

## Run
1. Install Node.js and MongoDB (local) or use a MongoDB Atlas URI.
2. Backend: `cd backend && npm install && cp .env.example .env` (edit JWT_SECRET) then `npm run dev` (port 5000).
3. Frontend (new terminal): `cd frontend && npm install && npm run dev` (open http://localhost:5173).

## Demo logins (created automatically on first run)
- Admin: admin@emerful.com / admin123
- Partner: partner@emerful.com / partner123
- Customer: customer@emerful.com / customer123

## Test the workflow
Customer books fuel → Admin assigns Ravi Kumar → Partner accepts → Start trip → Mark delivered → Customer sees Delivered. Customer can cancel only Pending/Assigned orders.
