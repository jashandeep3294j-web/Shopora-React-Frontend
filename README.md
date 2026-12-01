# Shopora React Frontend

A responsive, frontend-only e-commerce demo built with React, Vite, React Router and Lucide icons.

## Run it
1. Install Node.js if needed.
2. Open this folder in VS Code.
3. In the terminal run:
   ```bash
   npm install
   npm run dev
   ```
4. To open on your phone while on the same Wi-Fi:
   ```bash
   npm run dev -- --host 0.0.0.0
   ```
   Open the `Network` URL printed by Vite on your phone.

## Pages
- `/` Home
- `/shop` Shop/search/category filter
- `/product/1` Product details
- `/login`, `/register`, `/forgot-password`
- `/cart`, `/checkout`
- `/wishlist`, `/orders`, `/profile`, `/contact`

## Backend intentionally not included
This is a frontend-only project as requested. Cart, wishlist, demo account, and demo orders use localStorage in this browser. Register/login are not secure authentication, forgot password does not send email, checkout does not process payment, and contact form does not send a message. Replace the demo logic in `src/pages/Auth.jsx`, `src/pages/Checkout.jsx`, and `src/pages/Account.jsx` with your own backend API calls later. Do not use real passwords or payment details in the demo.

Product images are loaded from Unsplash URLs and require internet access.
