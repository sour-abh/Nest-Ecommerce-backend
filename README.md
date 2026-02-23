# Eccom-Nest: E-commerce Backend API

A robust, scalable, and secure e-commerce backend built with **NestJS**, **Prisma**, and **PostgreSQL**. This project provides a full-featured API for managing users, products, categories, shopping carts, orders, and payments.

## 🚀 Tech Stack

- **Framework:** [NestJS](https://nestjs.com/)
- **Database:** [PostgreSQL](https://www.postgresql.org/)
- **ORM:** [Prisma](https://www.prisma.io/)
- **Authentication:** [Passport.js](http://www.passportjs.org/) & [JWT](https://jwt.io/)
- **Validation:** [class-validator](https://github.com/typestack/class-validator) & [class-transformer](https://github.com/typestack/class-transformer)
- **Documentation:** [Swagger/OpenAPI](https://swagger.io/)
- **Payment Gateway:** [Stripe](https://stripe.com/)
- **Security:** Rate limiting with `@nestjs/throttler`

---

## 🏗️ Project Architecture

The project follows the standard NestJS modular architecture, where each feature is encapsulated in its own module.

### Core Modules

- **AuthModule:** Manages user registration, login, and token refreshment.
- **UsersModule:** Handles user profiles and administrative user management.
- **CategoryModule:** Manages product categories.
- **ProductsModule:** Handles product catalog, stock management, and filtering.
- **CartModule:** Manages the shopping cart for authenticated users.
- **OrdersModule:** Handles order creation, status updates, and history.
- **PaymentsModule:** Integrates Stripe for secure payment processing.
- **PrismaModule:** Global module providing the Prisma service for database interactions.

---

## 🔒 Authentication & Security

### Strategies

1.  **JWT Access Token:** Short-lived tokens used for authenticating requests.
2.  **JWT Refresh Token:** Long-lived tokens stored in the database to generate new access tokens without re-login.

### Guards

- `JwtAuthGuard`: Protects routes by validating the Access JWT.
- `RefreshTokenGuard`: Used specifically for the token refresh endpoint.
- `RoleGuard`: Implements Role-Based Access Control (RBAC). Only users with the `ADMIN` role can access certain endpoints.

### Custom Decorators

- `@Roles(Role.ADMIN)`: Applied to endpoints to specify required roles.
- `@GetUser()`: Extracts user information from the request object.
- `@ModerateThrottle()`, `@RelaxedThrottle()`, `@StrictThrottle()`: Custom rate limiting per endpoint.

---

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL
- npm or yarn

### Installation

1.  Clone the repository
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up your environment variables:
    Create a `.env` file in the root directory and add the following:
    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/eccom_db?schema=public"
    JWT_SECRET="your-access-token-secret"
    JWT_REFRESH_SECRET="your-refresh-token-secret"
    STRIPE_SECRET_KEY="your-stripe-secret"
    ALLOWED_ORIGINS="http://localhost:3000"
    PORT=3001
    ```
4.  Run Prisma migrations:
    ```bash
    npx prisma migrate dev
    ```
5.  Start the server:
    ```bash
    npm run start:dev
    ```

---

## 📖 API Documentation (Swagger)

The API documentation is automatically generated using Swagger. Once the server is running, you can access it at:
`http://localhost:3001/api/docs`

---

## 📂 Endpoints Detailed Overview

### 🔐 Authentication (`/api/v1/auth`)

| Method | Endpoint    | Description                              | Auth Required |
| :----- | :---------- | :--------------------------------------- | :------------ |
| POST   | `/register` | Register a new user                      | No            |
| POST   | `/login`    | Authenticate user and return tokens      | No            |
| POST   | `/refresh`  | Refresh access token using refresh token | JWT Refresh   |
| POST   | `/logout`   | Invalidate the current session           | JWT Access    |

### 👤 Users (`/api/v1/users`)

| Method | Endpoint       | Description                       | Auth Required |
| :----- | :------------- | :-------------------------------- | :------------ |
| GET    | `/me`          | Get the current user's profile    | JWT Access    |
| PATCH  | `/me`          | Update the current user's profile | JWT Access    |
| PATCH  | `/me/password` | Update user password              | JWT Access    |
| DELETE | `/me`          | Delete own account                | JWT Access    |
| GET    | `/`            | List all users (Paginated)        | ADMIN         |
| GET    | `/:id`         | Find user by ID                   | JWT Access    |
| DELETE | `/:id`         | Delete user account by ID         | ADMIN         |

### 🏷️ Categories (`/api/v1/categories`)

| Method | Endpoint      | Description                                | Auth Required |
| :----- | :------------ | :----------------------------------------- | :------------ |
| GET    | `/all`        | Get all categories with pagination/filters | No            |
| GET    | `/:id`        | Get category by ID                         | No            |
| GET    | `/slug/:slug` | Get category by slug                       | No            |
| POST   | `/`           | Create a new category                      | ADMIN         |
| PATCH  | `/:id`        | Update a category                          | ADMIN         |
| DELETE | `/:id`        | Delete a category                          | ADMIN         |

### 📦 Products (`/api/v1/products`)

| Method | Endpoint     | Description                              | Auth Required |
| :----- | :----------- | :--------------------------------------- | :------------ |
| GET    | `/`          | List all products (Filtered & Paginated) | No            |
| GET    | `/:id`       | Get product details by ID                | No            |
| POST   | `/`          | Create a new product                     | ADMIN         |
| PATCH  | `/:id`       | Update product details                   | ADMIN         |
| PATCH  | `/:id/stock` | Update product stock levels              | ADMIN         |
| DELETE | `/:id`       | Delete a product                         | ADMIN         |

### 🛒 Shopping Cart (`/api/v1/cart`)

| Method | Endpoint     | Description                     | Auth Required |
| :----- | :----------- | :------------------------------ | :------------ |
| GET    | `/`          | Get current user's cart         | JWT Access    |
| POST   | `/items`     | Add product to cart             | JWT Access    |
| PATCH  | `/items/:id` | Update quantity of a cart item  | JWT Access    |
| DELETE | `/items/:id` | Remove item from cart           | JWT Access    |
| DELETE | `/`          | Clear entire cart               | JWT Access    |
| POST   | `/merge`     | Merge guest cart with user cart | JWT Access    |

### 🧾 Orders (`/api/v1/orders`)

| Method | Endpoint     | Description                   | Auth Required |
| :----- | :----------- | :---------------------------- | :------------ |
| POST   | `/`          | Create a new order from cart  | JWT Access    |
| GET    | `/`          | Get list of user's own orders | JWT Access    |
| GET    | `/user/:id`  | Get own order details by ID   | JWT Access    |
| DELETE | `/user/:id`  | Cancel own order              | JWT Access    |
| GET    | `/admin/all` | Get all orders from all users | ADMIN         |
| GET    | `/admin/:id` | Get any order by ID           | ADMIN         |
| PATCH  | `/admin/:id` | Update order (status, etc.)   | ADMIN         |

### 💳 Payments (`/api/v1/payments`)

| Method | Endpoint          | Description                             | Auth Required |
| :----- | :---------------- | :-------------------------------------- | :------------ |
| POST   | `/create-intent`  | Create a Stripe payment intent          | JWT Access    |
| POST   | `/Confirm`        | Confirm payment and update order status | JWT Access    |
| GET    | `/`               | Get payment history                     | JWT Access    |
| GET    | `/:id`            | Get payment details by ID               | JWT Access    |
| GET    | `/order/:orderId` | Get payment details by Order ID         | JWT Access    |

---

## 🛡️ Security Features

- **CORS:** Configuration for cross-origin resource sharing.
- **Throttling:** Applied to prevent brute-force and DoS attacks.
- **Global Validation Pipe:** Ensures all request payloads adhere to DTO schemas.
- **Prisma Middleware/Logging:** Optimized queries and database monitoring.

## 📄 License

This project is [UNLICENSED](LICENSE).
