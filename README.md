# AUREL — Multi-Store E-commerce SaaS

\<p align="center">
&#x20; \<strong>A modern e-commerce platform built for independent fashion and lifestyle businesses.\</strong>
\</p>

\<p align="center">
&#x20; \<a href="[https://aurel-ecommerce-saa-s.vercel.app/](https://aurel-ecommerce-saa-s.vercel.app/)">
&#x20;   \<img src="[https://img.shields.io/badge/LIVE_DEMO-Visit_AUREL-8B9EFF?style=for-the-badge](https://img.shields.io/badge/LIVE_DEMO-Visit_AUREL-8B9EFF?style=for-the-badge)" alt="Live Demo"/>
&#x20; \</a>
&#x20; \<img src="[https://img.shields.io/badge/STATUS-DEPLOYED-success?style=for-the-badge](https://img.shields.io/badge/STATUS-DEPLOYED-success?style=for-the-badge)" alt="Deployed"/>
&#x20; \<img src="[https://img.shields.io/badge/PROJECT-FULL_STACK-blue?style=for-the-badge](https://img.shields.io/badge/PROJECT-FULL_STACK-blue?style=for-the-badge)" alt="Full Stack"/>
\</p>

---

## Overview

**AUREL** is a multi-tenant e-commerce SaaS platform designed to help independent businesses manage their own online stores.

Each store has its own products, customers, cart, orders and store-owner dashboard, while a central super-admin dashboard provides platform-level management.

## Website Preview

## Website Preview

<p align="center">
  <img
    src="./Screenshot_23-12-2026_135412_aurel-ecommerce-saa-s.vercel.app.jpeg"
    width="100%"
    alt="AUREL Homepage Preview"
  />
</p>

## Key Features

- Multi-store architecture with store-specific data.
- Customer registration and authentication.
- Product and category management.
- Product variants with size and colour selection.
- Shopping cart and wishlist.
- Customer order placement and order tracking.
- Cash on Delivery (COD) checkout.
- Store-owner dashboard and management.
- Super-admin dashboard for platform management.
- Store activation and deactivation.
- Responsive storefront experience.

## User Roles

| Role | Capabilities |
|---|---|
| **Customer** | Browse products, wishlist, cart, checkout and track orders |
| **Store Owner** | Manage products, categories, inventory and customer orders |
| **Super Admin** | Manage stores, monitor platform activity and control store status |

## Multi-Store Experience

AUREL supports multiple independent stores within one platform.

Each store has its own:
- Storefront and product catalogue
- Customer shopping cart and wishlist
- Orders and inventory
- Store-owner dashboard

Store-specific data isolation helps prevent information from one store being exposed to another.

## Tech Stack

### Frontend
<!-- Tech Stack Icons -->
<p align="left">
  <img src="https://skillicons.dev/icons?i=react,vite,js,html,css" />
</p>

### Backend
<p align="left">
  <img src="https://skillicons.dev/icons?i=nodejs,express" />
</p>

### Database
<p align="left">
  <img src="https://skillicons.dev/icons?i=mysql" />
</p>

### Tools
<p align="left">
  <img src="https://skillicons.dev/icons?i=git,github,vscode,postman" />
</p>

## Live Demo

<p align="center">
  <a href="https://aurel-ecommerce-saa-s.vercel.app/">
    <img src="https://img.shields.io/badge/Live%20Demo-Visit%20AUREL-1f6b50?style=for-the-badge&logo=vercel&logoColor=white" />
  </a>
  <a href="https://github.com/vetrivel-dev7/Aurel-ecommerce-SaaS-">
    <img src="https://img.shields.io/badge/GitHub-View%20Repository-24292e?style=for-the-badge&logo=github&logoColor=white" />
  </a>
</p>

## Project Highlights

- Multi-store SaaS architecture
- Role-based access for Customers, Store Owners and Super Admin
- Store-specific product, cart, wishlist and order management
- Product variants with size, colour and stock tracking
- JWT authentication and protected routes
- Responsive storefront and admin dashboards
- COD-based order placement and management

## System Architecture

```mermaid
flowchart TD
    A[Customer] --> F[React Frontend]
    B[Store Owner] --> F
    C[Super Admin] --> F

    F --> G[Axios API Requests]
    G --> H[Node.js + Express Backend]

    H --> I[JWT Authentication]
    H --> J[Role-Based Access Control]
    H --> K[Store Isolation Middleware]

    K --> L[REST API Routes]
    L --> M[MySQL Database]

    M --> N[Stores]
    M --> O[Users]
    M --> P[Products & Variants]
    M --> Q[Cart & Wishlist]
    M --> R[Orders]
```

### Architecture Overview

- **Frontend:** React application powered by Vite.
- **Backend:** Node.js and Express REST API.
- **Authentication:** JWT-based authentication.
- **Authorization:** Role-based access control.
- **Multi-tenancy:** Store-specific data isolation.
- **Database:** MySQL relational database.

## Project Structure

```text
AUREL/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── assets/
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── index.js
│
└── README.md
```

## Live Demo

\<p align="center">   \<a href="[https://aurel-ecommerce-saa-s.vercel.app/](https://aurel-ecommerce-saa-s.vercel.app/)">     \<strong>Explore AUREL Live →\</strong>   \</a> \</p>

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/vetrivel-dev7/Aurel-ecommerce-SaaS-.git
cd Aurel-ecommerce-SaaS-
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` folder.

Configure your local database credentials and JWT secret using the variable names expected by the backend.

Never commit your `.env` file or expose production credentials.

### 5. Start the backend

```bash
cd server
npm start
```

### 6. Start the frontend

```bash
cd client
npm run dev
```

Open the local frontend URL shown by Vite in your browser.

## Future Improvements

- Online payment gateway integration.
- Custom domains for individual stores.
- Automated SaaS subscription and billing.
- Persistent cloud image storage.

## Developer

**Vetrivel**

Full-Stack Developer | Building Digital Experiences

- GitHub: [@vetrivel-dev7](https://github.com/vetrivel-dev7)
- LinkedIn: [Connect with me](https://www.linkedin.com/in/vetri-vel-b506bb398/)
- Email: [vetrivel.dev7@gmail.com](mailto\:vetrivel.dev7@gmail.com)

---

\<p align="center">
&#x20; \<strong>Built with passion by Vetrivel.\</strong>
\</p>
