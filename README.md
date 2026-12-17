
# 🌷 Monthly Budget Planner & Expense Tracker

A MERN stack application that helps users plan their monthly income, allocate budgets across categories, track daily expenses, and monitor their savings.

## ✨ Features

- **User Authentication:** Register and log in using email and password.
- **Monthly Income Planning:** Set your income separately for each month.
- **Category-wise Budget Allocation:** Divide your income across eight expense categories.
- **Automatic Budget Saving:** Save budget changes automatically.
- **Expense Management:** Add and delete expenses.
- **Category-wise Tracking:** Compare planned budgets with actual spending.
- **Monthly Overview:** View income, planned budget, actual spending, and available balance.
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

## 🏗️ Project Structure

```text
ExpenseTracker/
│
├── client/
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       ├── main.jsx
│       └── assets/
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

Replace the placeholder values with your own MongoDB connection string and a strong JWT secret.

### 5. Start the backend server

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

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

## 🖼️ Screenshots

### Monthly Budget Planner Dashboard

![Expense Tracker Dashboard](screenshots/dashboard.png)

## 🤖 AI-Assisted Development – CodeZero

CodeZero was used as an AI-assisted development tool during this project to understand the project architecture and analyze the existing codebase.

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
- Explained monthly budget allocation, automatic saving, and expense management.

**Independent Verification:**
- Reviewed the identified project files.
- Checked the frontend and backend implementation.
- Confirmed that the React production build completed successfully using `npm run build`.

**Outcome:**
Gained a better understanding of the complete MERN application architecture and the responsibilities of its main files.

**Code Changes:** None. This activity was analysis-only.

## 👩‍💻 Author

**Manaschaya04**

GitHub: [Manaschaya04](https://github.com/Manaschaya04)

## 📌 Repository

[Monthly Budget Planner & Expense Tracker](https://github.com/Manaschaya04/Monthly-Budget-Planner-Expense-Tracker)
