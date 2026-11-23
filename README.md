# Nexora

Nexora is a MERN stack e-commerce application built using React, Node.js, Express.js and MongoDB.

The application includes JWT-based authentication, Redux state management, product and cart functionality, checkout flow, and an admin dashboard for managing products. It also integrates Cloudinary for product image management and was tested locally using Selenium WebDriver with Python.

## Features

### User Features
- User registration and login
- JWT-based authentication
- Dynamic product listing from the database
- Razorpay payment flow (Test Mode)

### Admin Features
- Dedicated admin dashboard
- Add new products with Cloudinary image uploads
- Update existing products and their images
- Manage product information
- Role-based access control for admin routes

### Other Features
- Redux Toolkit for application state management
- REST APIs using Node.js and Express
- MongoDB database integration
- Cloudinary integration for image storage and delivery
- Local browser testing using Selenium

## Tech Stack

**Frontend**
- React.js
- JavaScript
- React Hooks
- Redux Toolkit
- Axios
- HTML5
- CSS3

**Backend**
- Node.js
- Express.js
- JWT Authentication
- MongoDB
- Mongoose

**Image Management**
- Cloudinary

**Payment Integration**
- Razorpay (Test Mode)

**Testing**
- Selenium WebDriver
- Python

**Tools**
- Git
- GitHub

## Authentication and Authorization

Nexora uses JWT-based authentication to authenticate users.

After a successful login, the backend generates a JWT token. The frontend stores the token and sends it with protected API requests.

Backend middleware verifies the token before allowing access to protected routes.

The application also implements role-based authorization to distinguish between regular users and administrators.

- **User:** Can browse products, manage their cart and proceed through checkout.
- **Admin:** Can access the admin dashboard to add and update products.

### Admin Access Setup

Admin access is not granted through the public registration process.

When you download and run the project, your newly registered account receives the default `user` role.

To access the admin dashboard, you must:

1. Configure your own MongoDB database.
2. Register an account through the application.
3. Open your MongoDB database using MongoDB Atlas.
4. Locate your account in the users collection.
5. Manually change the account's `role` field from `user` to `admin`.

After updating the role, you can log in and access the admin dashboard.

## State Management

Redux Toolkit is used to manage shared application state.

It is mainly used for authentication-related data and cart state, allowing this information to be accessed across different components.

## Image Management with Cloudinary

Cloudinary is used to store and deliver product images instead of handling image storage and delivery directly through the application server.

This offloads image storage and image delivery requests from the backend, preventing them from competing with business logic for server resources such as CPU and RAM.

It also provides optimized image delivery, helping improve image loading performance.

## Testing

The application was tested using Selenium WebDriver with Python.

Testing was performed against the application running locally on `localhost`.

Selenium was used to automate browser interactions and test important user flows.

The tested flow includes:

Login → Browse Products → Add to Cart → Update Cart → Checkout

## Getting Started

### 1. Clone the Repository

Clone the Nexora repository and navigate to the project directory.

### 2. Install Dependencies

Install the required dependencies for both the frontend and backend using npm.

### 3. Configure Environment Variables

Configure the required backend environment variables, including:

- MongoDB connection string
- JWT secret
- Server port
- Cloudinary cloud name
- Cloudinary API key
- Cloudinary API secret
- Razorpay key ID and key secret (for payment integration)

Configure the frontend environment variables required for API communication.

### 4. Run the Application

Start the backend and frontend development servers separately and open the local frontend URL in your browser.

## Selenium Testing

Make sure the frontend and backend are running locally before executing the Selenium tests.

The Selenium test scripts are written in Python and use Selenium WebDriver to interact with the application through the browser.

## API

The backend provides REST APIs for the main application functionality, including:

- Authentication
- Products
- Cart
- Orders
- Payment
- Admin product management

Protected APIs require a valid JWT token. Admin-specific APIs additionally require the authenticated account to have the `admin` role.

## Development Work

The main development work included:

- Building the frontend using React
- Implementing reusable components and React Hooks
- Managing application state using Redux Toolkit
- Implementing JWT-based authentication
- Developing REST APIs using Node.js and Express
- Integrating MongoDB using Mongoose
- Implementing role-based authorization
- Developing an admin dashboard for adding and updating products
- Integrating Cloudinary for product image uploads, storage and delivery
- Implementing cart and checkout functionality
- Integrating Razorpay payment flow in test mode
- Integrating frontend and backend APIs using Axios
- Automating user flows using Selenium WebDriver and Python
- Debugging frontend and backend API integration

## Project Status

Nexora is a completed MERN stack e-commerce project developed to practice full-stack application development, authentication, role-based authorization, state management, API integration, cloud-based image management, payment integration, admin functionality and browser automation testing.

## Author

**Piyush Negi**
