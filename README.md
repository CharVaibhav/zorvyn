# Zorvyn Finance Dashboard Backend

A robust, scalable Node.js/Express backend built for evaluating advanced financial metrics, user management, and demographic data analytics. This project was developed focusing on architectural clarity, security, and complex data intelligence.

## 🏗️ Architecture & Design Decisions

This backend is structured using a strict **Model-Controller-Route pattern**, abstracting database interactions away from API logic to ensure separation of concerns and maintainability.

*   **Database**: Supabase / PostgreSQL. Chosen for standard relational capabilities while allowing native cloud deployments.
*   **Authentication**: Custom JSON Web Tokens (JWT) working alongside `bcryptjs` and `google-auth-library` to support both classic and OAuth login flows.
*   **Access Control**: Role-Based Access Control (RBAC) middleware protecting APIs from unauthorized actions.
*   **Validation**: `joi` object schema validation to sanitize incoming payloads gracefully before ever touching controller logic.
*   **Error Handling**: A Global Error Handler middleware to intercept async crashes and return unified HTTP status codes and JSON payloads.

---

## 🎯 Core Modules

### 1. Unified Authentication (`/api/auth`)
*   `POST /register` - Secure bcrypt registration returning a signed session token.
*   `POST /login` - Standard JWT issuance.
*   `POST /google` - Verifies Google's `idToken` strictly on the backend using `google-auth-library` and issues an internal JWT session (best practice for decoupling frontend flow).

### 2. User & Role Management (`/api/users`)
*   `GET /` - Fetches the directory of users.
*   `PUT /:id/role` - Modifies a user's permission level (`viewer`, `analyst`, `admin`).
*(Protected by global RBAC).*

### 3. Core Financial Records (`/api/records`)
Full CRUD functionality exposing the 20,000-row generic financial dataset. Included features are dynamic offset pagination and Supabase-powered query-string filters.

### 4. Advanced Business Intelligence Analytics (`/api/analytics`)
To fulfill the evaluation criteria realistically, the backend computes complex aggregations formatted explicitly for modern frontend charting libraries (Chart.js, Recharts, Nivo), saving the frontend from heavy DOM-blocking calculations.

*   `GET /dashboard` - Evaluates the overarching KPIs, rendering pie chart schemas for `Expense Breakdowns` and bar charts for `Occupation Income`.
*   `GET /consultant` - Powerful demographic slicing. Reveals "The Metro Drain" matrix (comparing City Tiers against wealth retention) and the "EMI Trap" ratio via Dynamic Age Bucketing.
*   `GET /predictive` - Calculates a "Default Risk Scorer", predicting financial vulnerability based on the Debt-to-Income ratio of core fixed expenses.

---

## 🚀 Setup Instructions

1.  **Clone the repository**.
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Environment Configuration**: Create a `.env` file at the root.
    ```env
    PORT=3000
    SUPABASE_URL=your_supabase_url
    SUPABASE_KEY=your_supabase_service_role_key
    GOOGLE_CLIENT_ID=your_google_oauth_client_id
    JWT_SECRET=your_secure_randomly_generated_string
    ```
    *(Note: Using the `service_role` key allows the backend to securely govern the database directly via code).*
4.  **Run Development Server**:
    ```bash
    npm run dev
    ```

## 🔐 Security & Reliability Overview

*   **Stateless Sessions**: Employs stateless JWTs configured strictly via centralized middleware.
*   **Data Integrity**: Data ingestion via `/api/auth/register` passes through a `Joi` validation layer.
*   **Rate Limiting**: Protects all endpoints from DDoS attacks and brute-forcing using `express-rate-limit` (150 requests per 15 min rule).
*   **Fail-safes**: The backend implements a terminal Global Error Handler to guarantee no unhandled promise rejections or database timeouts take down the Express service.
