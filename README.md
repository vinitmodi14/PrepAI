# 🤖 PrepAI – AI-Powered Job Preparation Platform

PrepAI is a full-stack **AI-powered job preparation platform** built using the **MERN stack**. It helps users prepare for job interviews by analyzing their profiles, generating personalized interview questions using **Google Gemini AI**, and producing AI-based interview reports.

The application provides secure authentication, protected routes, interview preparation, AI-powered evaluation, and persistent interview reports.

---

## ✨ Features

### 🔐 User Authentication

* User registration and login.
* JWT-based authentication.
* Protected frontend routes.
* Authentication middleware for backend APIs.
* JWT token blacklisting for secure logout and token invalidation.

### 🧠 AI-Powered Interview Preparation

* Generates personalized interview questions using **Google Gemini AI**.
* Questions can be tailored according to the user's information.
* Provides an interactive interview preparation experience.

### 🎤 AI Interview

* Users can participate in an AI-generated interview.
* Interview questions are dynamically generated.
* Interview responses are evaluated using AI.
* Generates an interview report based on the user's performance.

### 📊 Interview Reports

* Stores interview results in MongoDB.
* Maintains interview history for authenticated users.
* Provides structured interview feedback.

### 📁 File Upload

* Backend file-upload middleware for handling user-provided files.
* Supports processing of uploaded candidate information for AI-powered preparation.

### 🎨 Responsive Frontend

* Built with **React.js and Vite**.
* Feature-based frontend architecture.
* Responsive user interface.
* SCSS-based styling.
* Protected routes for authenticated pages.

---

## 🛠️ Tech Stack

| Category                 | Technology       |
| ------------------------ | ---------------- |
| Frontend                 | React.js         |
| Build Tool               | Vite             |
| Styling                  | SCSS             |
| Backend                  | Node.js          |
| API Framework            | Express.js       |
| Database                 | MongoDB          |
| Authentication           | JWT              |
| AI                       | Google Gemini AI |
| PDF / Browser Automation | Puppeteer        |
| API Architecture         | REST             |
| Language                 | JavaScript       |

---

## 🏗️ Project Architecture

PrepAI follows a **separated frontend/backend architecture**.

```text
                         ┌──────────────────────┐
                         │      PrepAI User     │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │   React + Vite       │
                         │      Frontend        │
                         └──────────┬───────────┘
                                    │
                              REST API Calls
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │   Node.js + Express  │
                         │       Backend        │
                         └──────────┬───────────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              │                     │                     │
              ▼                     ▼                     ▼
       ┌─────────────┐      ┌──────────────┐      ┌──────────────┐
       │   MongoDB   │      │  Gemini AI   │      │    Auth      │
       │  Database   │      │    Service   │      │ JWT + Blacklist│
       └─────────────┘      └──────────────┘      └──────────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │ Interview Evaluation │
                         │   & AI Report        │
                         └──────────────────────┘
```

---

# 📂 Project Structure

```text
PrepAI Project/
│
├── Backend/
│   ├── server.js
│   ├── package.json
│   │
│   └── src/
│       ├── app.js
│       │
│       ├── config/
│       │   └── database.js
│       │
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   └── interview.controller.js
│       │
│       ├── middlewares/
│       │   ├── auth.middleware.js
│       │   └── file.middleware.js
│       │
│       ├── models/
│       │   ├── user.model.js
│       │   ├── blacklist.model.js
│       │   └── interviewReport.model.js
│       │
│       ├── routes/
│       │   ├── auth.routes.js
│       │   └── interview.routes.js
│       │
│       └── services/
│           └── ai.service.js
│
└── Frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    │
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── app.routes.jsx
        ├── style.scss
        │
        ├── style/
        │   └── button.scss
        │
        └── features/
            │
            ├── auth/
            │   ├── auth.context.jsx
            │   ├── auth.form.scss
            │   │
            │   ├── components/
            │   │   └── Protected.jsx
            │   │
            │   ├── hooks/
            │   │   └── useAuth.js
            │   │
            │   ├── pages/
            │   │   ├── Login.jsx
            │   │   └── Register.jsx
            │   │
            │   └── services/
            │       └── auth.api.js
            │
            └── interview/
                ├── interview.context.jsx
                ├── hooks/
                │   └── useInterview.js
                │
                ├── pages/
                │   ├── Home.jsx
                │   └── Interview.jsx
                │
                ├── services/
                │   └── interview.api.js
                │
                └── style/
                    ├── home.scss
                    └── interview.scss
```

---

# 🔙 Backend Architecture

The backend is built with **Node.js and Express.js** and follows a modular structure.

## `server.js`

The main entry point of the backend application.

It is responsible for starting the Node.js server and connecting the application to the Express application.

---

## `src/app.js`

Configures the Express application.

Responsibilities include:

* Express configuration
* Middleware configuration
* Route registration
* API setup
* Request/response handling

---

## ⚙️ Config

### `database.js`

Handles the MongoDB database connection.

```text
Backend
   │
   ▼
database.js
   │
   ▼
MongoDB
```

---

# 🎮 Controllers

Controllers contain the application's request-handling logic.

### `auth.controller.js`

Responsible for authentication-related operations such as:

* User registration
* User login
* User logout
* JWT generation
* Token invalidation

### `interview.controller.js`

Handles interview-related operations such as:

* Starting interviews
* Generating interview questions
* Processing interview responses
* Generating interview reports
* Saving interview results

---

# 🛡️ Middlewares

### `auth.middleware.js`

Protects private API endpoints.

The middleware:

```text
Client Request
      │
      ▼
Authorization Header
      │
      ▼
JWT Verification
      │
      ├── Valid ──► Continue
      │
      └── Invalid ► Reject Request
```

### `file.middleware.js`

Handles file uploads received by the backend.

---

# 🗄️ Database Models

PrepAI uses MongoDB for persistent data storage.

### `user.model.js`

Stores user-related information.

```text
User
├── Authentication Information
├── Profile Information
└── Other User Data
```

### `blacklist.model.js`

Stores invalidated JWT tokens.

This allows the backend to reject tokens that have been explicitly blacklisted, providing an additional security layer.

### `interviewReport.model.js`

Stores AI-generated interview results and reports.

```text
Interview
    │
    ▼
AI Evaluation
    │
    ▼
Interview Report
    │
    ▼
MongoDB
```

---

# 🧠 AI Service

### `ai.service.js`

The AI service acts as the integration layer between PrepAI and **Google Gemini AI**.

It is responsible for AI-powered functionality such as:

* Generating interview questions
* Evaluating interview responses
* Producing personalized feedback
* Generating interview reports

```text
                    User
                      │
                      ▼
               Interview Page
                      │
                      ▼
                Backend API
                      │
                      ▼
                 AI Service
                      │
                      ▼
                Gemini AI
                      │
                      ▼
              AI Response
                      │
                      ▼
             Interview Report
```

---

# 🎨 Frontend Architecture

The frontend is built using **React.js + Vite**.

The project follows a **feature-based architecture**, separating authentication and interview functionality.

---

## 🔑 Authentication Feature

```text
features/auth/
│
├── auth.context.jsx
├── auth.form.scss
│
├── components/
│   └── Protected.jsx
│
├── hooks/
│   └── useAuth.js
│
├── pages/
│   ├── Login.jsx
│   └── Register.jsx
│
└── services/
    └── auth.api.js
```

### `auth.context.jsx`

Manages authentication state throughout the application.

### `useAuth.js`

Provides a reusable hook for accessing authentication functionality.

### `Protected.jsx`

Prevents unauthenticated users from accessing protected application pages.

### `Login.jsx`

Provides the user login interface.

### `Register.jsx`

Provides the user registration interface.

### `auth.api.js`

Handles API requests related to authentication.

---

# 🎤 Interview Feature

```text
features/interview/
│
├── interview.context.jsx
│
├── hooks/
│   └── useInterview.js
│
├── pages/
│   ├── Home.jsx
│   └── Interview.jsx
│
├── services/
│   └── interview.api.js
│
└── style/
    ├── home.scss
    └── interview.scss
```

### `interview.context.jsx`

Maintains interview-related state across the application.

### `useInterview.js`

Provides reusable interview functionality through a custom React hook.

### `Home.jsx`

Provides the main interview preparation interface.

### `Interview.jsx`

Handles the interactive interview experience.

### `interview.api.js`

Communicates with the backend interview APIs.

---

# 🔄 Application Flow

## 1. Registration

```text
User
 │
 ▼
Register Page
 │
 ▼
auth.api.js
 │
 ▼
Express API
 │
 ▼
auth.controller.js
 │
 ▼
User Model
 │
 ▼
MongoDB
```

---

## 2. Login

```text
User
 │
 ▼
Login Page
 │
 ▼
Authentication API
 │
 ▼
JWT Generated
 │
 ▼
Authenticated User
```

---

## 3. Interview Preparation

```text
User
 │
 ▼
Interview Home
 │
 ▼
Start Interview
 │
 ▼
Interview API
 │
 ▼
Interview Controller
 │
 ▼
AI Service
 │
 ▼
Gemini AI
 │
 ▼
Generated Questions
 │
 ▼
Interview Page
```

---

## 4. Interview Evaluation

```text
User Response
      │
      ▼
Interview API
      │
      ▼
Interview Controller
      │
      ▼
AI Service
      │
      ▼
Gemini AI
      │
      ▼
AI Evaluation
      │
      ▼
Interview Report
      │
      ▼
MongoDB
```

---

# 🔐 Authentication & Security

PrepAI implements JWT-based authentication.

### Authentication Process

```text
┌──────────────┐
│    Login     │
└──────┬───────┘
       ▼
┌──────────────┐
│ Credentials  │
│ Verification │
└──────┬───────┘
       ▼
┌──────────────┐
│ JWT Created  │
└──────┬───────┘
       ▼
┌──────────────┐
│ Authenticated│
│    Request   │
└──────┬───────┘
       ▼
┌──────────────┐
│ JWT Verify   │
└──────┬───────┘
       ▼
┌──────────────┐
│ Protected API│
└──────────────┘
```

### Token Blacklisting

When a user logs out, the token can be added to the blacklist.

```text
Logout
  │
  ▼
JWT Token
  │
  ▼
Blacklist Model
  │
  ▼
Token Invalidated
```

This prevents an invalidated token from being reused to access protected resources.

---

# ⚙️ Installation

## Prerequisites

Make sure the following are installed:

* Node.js
* npm
* MongoDB
* Google Gemini API Key

---

## 1. Clone the Repository

```bash
git clone https://github.com/your-username/prepai.git
cd prepai
```

---

# 🔙 Backend Setup

Navigate to the backend:

```bash
cd Backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

Or, depending on the scripts defined in `package.json`:

```bash
npm start
```

---

# 🎨 Frontend Setup

Open another terminal:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at the URL displayed by Vite, typically:

```text
http://localhost:5173
```

---

# 🔑 Environment Variables

| Variable         | Purpose                            |
| ---------------- | ---------------------------------- |
| `PORT`           | Backend server port                |
| `MONGO_URI`      | MongoDB connection string          |
| `JWT_SECRET`     | Secret used for JWT authentication |
| `GEMINI_API_KEY` | Google Gemini API key              |

> **Important:** Never commit your `.env` file or API keys to GitHub.

---

# 📡 API Modules

PrepAI organizes its REST APIs into two primary route modules.

## Authentication Routes

```text
/auth
```

Handled by:

```text
auth.routes.js
        │
        ▼
auth.controller.js
```

Typical functionality includes:

* Register
* Login
* Logout

---

## Interview Routes

```text
/interview
```

Handled by:

```text
interview.routes.js
        │
        ▼
interview.controller.js
```

Typical functionality includes:

* Start interview
* Generate questions
* Submit interview responses
* Generate interview report
* Retrieve interview information

> Exact endpoints depend on the route definitions in the project.

---

# 📦 Dependencies

### Backend

The backend uses packages from the Node.js/Express ecosystem, including dependencies for:

* Express
* MongoDB
* JWT authentication
* Password hashing
* File uploads
* Gemini AI integration
* Puppeteer

### Frontend

The frontend uses:

* React
* React Router
* Vite
* SCSS
* Axios or API-based HTTP communication

Refer to the respective `package.json` files for the exact dependency versions.

---

# 📸 Screenshots

<img width="1362" height="642" alt="image" src="https://github.com/user-attachments/assets/be997770-c7c2-4b13-9fc3-88919b961daf" />
<img width="1363" height="640" alt="image" src="https://github.com/user-attachments/assets/b7bad761-ec39-49c8-9302-856800cd63be" />
<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/ddbb0812-0975-4411-87a3-9ed2928c607d" />
<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/cad2b144-6a3d-4d51-a4d9-fb1ec91f1547" />








# 🚀 Future Enhancements

Possible future improvements for PrepAI include:

* 🎙️ Voice-based AI interviews
* 📊 Detailed interview performance analytics
* 📄 Resume analysis and ATS scoring
* 🎯 Job description matching
* 📚 Personalized learning recommendations
* 🧑‍💼 Role-specific interview preparation
* 📈 Progress tracking
* 🔗 LinkedIn profile analysis
* 📋 Interview history dashboard
* 🏆 Interview performance scoring

---

# 🤝 Contributing

Contributions are welcome.

### 1. Fork the repository

### 2. Create a feature branch

```bash
git checkout -b feature/new-feature
```

### 3. Make your changes

### 4. Commit your changes

```bash
git commit -m "Add new feature"
```

### 5. Push your branch

```bash
git push origin feature/new-feature
```

### 6. Create a Pull Request

---

# 📜 License

This project is developed for educational and portfolio purposes.

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Vinit Modi**

Full Stack Developer
MERN Stack | AI Integration | REST APIs

---

# ⭐ Project Highlights

PrepAI demonstrates practical experience with:

* **MERN Stack Development**
* **RESTful API Design**
* **JWT Authentication**
* **JWT Token Blacklisting**
* **MongoDB Data Modeling**
* **Google Gemini AI Integration**
* **AI-Powered Interview Generation**
* **AI-Based Interview Evaluation**
* **React Context API**
* **Custom React Hooks**
* **Protected Routes**
* **File Upload Handling**
* **Vite**
* **SCSS**
* **Modular Backend Architecture**
* **Feature-Based Frontend Architecture**

---

## 💡 PrepAI in One Line

> **PrepAI is an AI-powered interview preparation platform that uses Gemini AI to generate personalized interviews, evaluate candidate responses, and provide actionable interview feedback.**
