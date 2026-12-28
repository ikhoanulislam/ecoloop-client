# EcoLoop — Smart Waste Collection & Recycling Platform

**Collect. Recycle. Renew.**

EcoLoop is a role-based waste management platform designed
to connect customers, collection operators and administrators
through a centralized digital recycling ecosystem.

## Live Links

- Website: https://ecoloop-client-ten.vercel.app
- Backend: https://ecoloop-server-rosy.vercel.app
- API Health: https://ecoloop-server-rosy.vercel.app/api/health
- Server Repository: https://github.com/ikhoanulislam/ecoloop-server

## Core Features

- Role-based authentication and protected dashboards
- Email/password authentication and Google sign-in
- Dynamic waste categories and service areas
- Multi-category waste pickup requests
- Waste collection scheduling and operator assignment
- Estimated and actual weight-based pricing
- Stripe test-mode payment integration
- Recycling records and material recovery calculations
- Recycling center management
- Administrative analytics and reporting
- Customer, operator and admin notifications
- Customer profile and account management
- EcoAI waste management assistant
- Responsive interface with dark mode support

## User Roles

### Customer
- Submit and track waste pickup requests
- View collection details and payment information
- Manage personal account information
- Monitor personal recycling impact

### Operator
- Manage assigned collection requests
- Schedule pickups and record actual waste weights
- Record recycling and material recovery information

### Administrator
- Manage waste categories, operators and service areas
- Review, approve and assign pickup requests
- Manage recycling centers
- Monitor platform analytics and revenue

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Animation | Motion |
| Backend | Express.js, Node.js |
| Database | MongoDB, Mongoose |
| Authentication | Better Auth, JWT |
| Payments | Stripe |
| Image Storage | Cloudinary |
| AI | Google Gemini |
| Analytics | Recharts |
| Deployment | Vercel |

## Local Development

Clone the repository:

    git clone https://github.com/ikhoanulislam/ecoloop-client.git
    cd ecoloop-client
    npm install

Create a `.env.local` file:

    NEXT_PUBLIC_APP_NAME=EcoLoop
    NEXT_PUBLIC_APP_URL=http://localhost:3000
    NEXT_PUBLIC_API_URL=http://localhost:5000
    NEXT_PUBLIC_DASHBOARD_PREVIEW=false

Start the development server:

    npm run dev

Production build:

    npm run build

## Security

EcoLoop uses server-side role checks, authenticated API
requests, resource ownership checks, payment verification
and transactional database operations.

Historical records are preserved through safe deactivation.
Permanent deletion is currently restricted.

## Release Notes

Stripe operates in test mode. Production availability of
external integrations depends on valid service configuration.

## Developer

IKHOANUL ISLAM

GitHub: https://github.com/ikhoanulislam

Developed as Assignment 10 — Smart Waste Collection
& Recycling Platform.
