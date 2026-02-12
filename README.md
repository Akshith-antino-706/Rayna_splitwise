# BillSplitter Hub

A full-stack application for splitting bills and expenses, featuring a React frontend and a Node.js/Express/TypeORM backend.

## Prerequisites

Before you begin, ensure you have the following installed on your machine:
- **Node.js** (v18 or higher recommended)
- **npm** (usually comes with Node.js)
- **Docker Desktop** (for the PostgreSQL database)
- **Git**

## Project Structure

- **backEnd/**: Node.js, Express, TypeORM API server.
- **client/**: React (Vite) frontend application.

## Setup Instructions

Follow these steps to set up the project from scratch.

### 1. Backend Setup (Database & API)

1. Open a terminal and navigate to the `backEnd` directory:
   ```bash
   cd backEnd
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the PostgreSQL database using Docker:
   ```bash
   docker-compose up -d
   ```
   *This will start a Postgres container on port 5432.*

4. Start the Backend server:
   ```bash
   npm run dev
   ```
   *The server should start on [http://localhost:3000](http://localhost:3000).*

### 2. Frontend Setup (User Interface)

1. Open a **new** terminal window (keep the backend one running).

2. Navigate to the `client` directory:
   ```bash
   cd client
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the Frontend development server:
   ```bash
   npm run dev
   ```
   *The application will typically start on [http://localhost:8080](http://localhost:8080) (or another available port like 8081/8082 - check the terminal output).*

## Running the Application

Once both servers are running:
1. Open your browser.
2. Go to the URL shown in your **Frontend** terminal (e.g., `http://localhost:8080`).
3. You can now use the application to create and manage bills.

## Troubleshooting

- **CORS Errors**: If you see "blocked by CORS policy" errors in the browser console, ensure the backend is running and that your frontend port is allowed in `backEnd/src/index.ts`.
- **Database Connection Failed**: Ensure Docker is running and the `billsplitter-db` container is up (`docker ps`).
- **Port Conflicts**: If port 3000 or 8080 is taken, the servers will try to use the next available port. Pay attention to the terminal logs.
