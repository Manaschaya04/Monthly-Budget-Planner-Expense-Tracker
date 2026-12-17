
# 🌷 Monthly Budget Planner & Expense Tracker

A MERN stack application that helps users plan their monthly income, allocate budgets across different categories, track daily expenses, and monitor their savings.

## ✨ Features

- **User Authentication:** Register and log in using email and password.
- **Monthly Income Planning:** Set your income separately for each month.
- **Category-wise Budget Allocation:** Divide your income across eight expense categories.
- **Automatic Budget Saving:** Save budget changes automatically.
- **Expense Management:** Add, view and delete expenses.
- **Category-wise Tracking:** Compare planned budgets with actual spending.
- **Monthly Overview:** View income, planned budget, actual spending and available balance.
- **Expense History:** View expenses for the selected month.
- **Previous Month Records:** Review savings from previously recorded months.
- **Input Validation:** Validate user inputs and display error messages.

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- CSS
- Axios

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- Mongoose

### Authentication
- JSON Web Token (JWT)
- bcryptjs

### Development Tools
- Visual Studio Code
- Git and GitHub
- CodeZero VS Code Extension
- GitHub Copilot CLI

## 🏗️ Application Architecture

The application follows the MERN stack architecture.

```text
              USER
                |
                v
       REACT FRONTEND
       (React + Vite)
                |
                | Axios API Requests
                | JWT Authentication
                v
       NODE.JS + EXPRESS
          REST APIs
                |
        -----------------
        |        |      |
        v        v      v
      AUTH    BUDGET  EXPENSE
      ROUTES  ROUTES  ROUTES
        |        |      |
        -----------------
                |
                v
             MONGODB
            (Mongoose)
                |
        -----------------
        |        |      |
        v        v      v
       User    Budget  Expense
       Model   Model   Model
```

### Main Project Components

**React Frontend**
- `client/src/main.jsx` - React application entry point.
- `client/src/App.jsx` - Main application component, UI, authentication, budget management and expense handling.
- `client/src/index.css` - Application styling.

**Node.js and Express Backend**
- `server.js` - Express server configuration, middleware, API routes and MongoDB connection.
- `routes/authRoutes.js` - Registration and login APIs.
- `routes/budgetRoutes.js` - Monthly budget APIs.
- `routes/expenseRoutes.js` - Expense management APIs.

**MongoDB Models**
- `models/User.js` - User information and authentication data.
- `models/Budget.js` - Monthly income, category allocations and saved budget records.
- `models/Expense.js` - Expense details, including title, amount, category, date and user reference.

**Database Connection**

Mongoose connects the Express backend to MongoDB using the `MONGO_URI` environment variable.

## 📁 Project Structure

```text
ExpenseTracker/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── models/
│   ├── User.js
│   ├── Expense.js
│   └── Budget.js
│
├── routes/
│   ├── authRoutes.js
│   ├── expenseRoutes.js
│   └── budgetRoutes.js
│
├── screenshots/
│   └── dashboard.png
│
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Manaschaya04/Monthly-Budget-Planner-Expense-Tracker.git
```

### 2. Navigate to the project folder

```bash
cd Monthly-Budget-Planner-Expense-Tracker
```

### 3. Install backend dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root project folder.

Add the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the placeholder values with your MongoDB connection string and a strong JWT secret.

**Note:** Keep your `.env` file private. Do not upload database credentials or secret keys to GitHub.

### 5. Start the backend server

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Make sure MongoDB is accessible using your configured connection string.

### 6. Install frontend dependencies

Open another terminal and navigate to the client folder:

```bash
cd client
npm install
```

### 7. Start the frontend application

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## 🧪 Production Build

To create a production build of the frontend:

```bash
cd client
npm run build
```

The production files are generated inside the `client/dist` folder.

## 🖼️ Application Screenshots

### Monthly Budget Planner Dashboard

![Monthly Budget Planner Dashboard](screenshots/dashboard.png)

## 🤖 AI-Assisted Development – CodeZero

CodeZero was used as an AI-assisted development tool during this project to understand the application architecture, review existing code, identify potential security improvements and analyze application testing requirements.

### Activity 1: Project Architecture Analysis

**Task:** Analyze the Monthly Budget Planner and Expense Tracker project.

**Prompt:**

"Analyze my Monthly Budget Planner and Expense Tracker project. Explain the React frontend, Node.js and Express backend, MongoDB models and database connection, user authentication, and monthly budget and expense management. Identify the important files responsible for each feature. Do not modify any files. Only analyze the existing project and explain your findings."

**How CodeZero helped:**
- Analyzed the existing project structure.
- Identified important frontend and backend files.
- Explained the React frontend and Express backend architecture.
- Explained MongoDB models and database relationships.
- Described JWT authentication and password hashing.
- Explained monthly budget allocation, automatic saving and expense management.

**Independent Verification:**
- Reviewed the identified project files.
- Checked the frontend and backend implementation.
- Confirmed that the React production build completed successfully using `npm run build`.

**Outcome:**

Gained a better understanding of the complete MERN application architecture and the responsibilities of its main files.

**Code Changes:** None. This activity was analysis-only.

### Activity 2: Authentication Security Audit

**Task:** Review the user authentication functionality and identify potential security vulnerabilities.

**Prompt:**

"Review the user authentication functionality in my Monthly Budget Planner and Expense Tracker. Analyze user registration, password hashing using bcrypt, user login and password verification, JWT token generation and verification, and frontend login and logout functionality. Identify potential security issues or improvements. Explain your findings with the relevant file names. Do not modify any files."

**How CodeZero helped:**
- Reviewed the authentication routes and User model.
- Verified the use of bcrypt for password hashing.
- Examined JWT generation and verification.
- Identified potential improvements related to password validation and login rate limiting.
- Highlighted risks involving token storage and logout behaviour.
- Recommended improvements to CORS configuration and shared authentication middleware.

**Independent Verification:**

Reviewed the following files:

- `routes/authRoutes.js`
- `routes/budgetRoutes.js`
- `routes/expenseRoutes.js`
- `models/User.js`
- `client/src/App.jsx`
- `server.js`
- `package.json`

**Outcome:**

Identified eight potential security improvements and gained a better understanding of authentication security in a MERN application.

**Code Changes:** None. This activity was analysis-only.

### Activity 3: Testing and Debugging Review

**Task:** Review the application workflows, identify potential bugs, and analyze validation and error handling.

**Prompt:**

"Review the testing and debugging aspects of my Monthly Budget Planner and Expense Tracker. Analyze registration, login, logout, monthly budget allocation, automatic saving, month switching, expense management, previous records, API validation and error handling. Identify potential bugs and improvements. Provide a manual testing checklist. Do not modify any files."

**How CodeZero helped:**
- Reviewed major application workflows.
- Identified possible issues with automatic budget saving and month switching.
- Analyzed frontend and backend validation.
- Identified potential API error-handling improvements.
- Generated a manual testing checklist with expected results.
- Identified areas requiring additional testing.

**Independent Verification:**

Reviewed the source files identified by CodeZero and manually exercised registration, login, expense operations, budget saving, month switching and previous-month records during development. Also verified the successful frontend production build.

**Outcome:**

Identified potential application improvements and created a testing checklist to support further validation of the application.

**Code Changes:** None. This activity was analysis-only.

## 🧪 Testing and Known Limitations

### Manual Testing Performed

The following application workflows were exercised during development:

- User registration and login.
- Adding and deleting expenses.
- Monthly income and budget allocation.
- Automatic budget saving.
- Switching between December 2026 and January 2027.
- Viewing previous-month savings.
- Frontend production build using `npm run build`.

### Known Limitations

The following improvements were identified during CodeZero analysis:

- Password strength validation can be improved.
- Login rate limiting is not implemented.
- JWT tokens are stored in browser localStorage.
- Server-side token revocation is not implemented during logout.
- Backend budget validation should also prevent allocations exceeding income.
- Automatic saving and month switching could benefit from request cancellation and response sequencing.
- Invalid expense IDs need more consistent API error responses.
- Previous-month reports could make better use of saved report snapshots.
- Closing and reopening months is implemented in backend routes but not exposed through the current frontend interface.
- Automated test scripts and a test framework are not currently configured.

These are known areas for future improvement. Additional edge cases from the CodeZero testing checklist still require manual verification.

## 👩‍💻 Author

**Manaschaya Thota**

GitHub: [Manaschaya04](https://github.com/Manaschaya04)

## 📌 Repository

[Monthly Budget Planner & Expense Tracker](https://github.com/Manaschaya04/Monthly-Budget-Planner-Expense-Tracker)
