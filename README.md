# PyChat

PyChat is a full-stack, AI-powered chat application that leverages the Google Gemini API to provide intelligent, real-time conversational experiences. The project consists of a modern, responsive frontend built with React, Vite, and Tailwind CSS, and a robust backend powered by Django REST Framework.

## Features

- **AI-Powered Conversations**: Integrates seamlessly with Google Gemini (`gemini-2.0-flash`) for intelligent, context-aware chatting.
- **Smart Chat Organization**: Automatically generates concise titles for conversations and categorizes them by date (Today, Yesterday, Previous 7 Days).
- **User Authentication**: Secure user registration, login, and session management.
- **Persistent Storage**: Saves user chat history securely using an SQLite database.
- **Modern UI/UX**: A responsive and accessible frontend built with Tailwind CSS, Shadcn, and Radix UI components.

## Tech Stack

### Frontend (`PyChat_app`)
- **Framework**: React 19, Vite
- **Styling**: Tailwind CSS 4, Shadcn UI, Radix UI
- **Language**: TypeScript
- **Networking**: Axios
- **Markdown**: React Markdown, Syntax Highlighter

### Backend (`PyChat_api`)
- **Framework**: Django 5.2, Django REST Framework
- **AI Integration**: Google GenAI SDK (`google-genai`)
- **Database**: SQLite
- **Authentication**: Django Session Authentication

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Backend Setup (`PyChat_api`)

1. Navigate to the backend directory:
   ```bash
   cd PyChat_api
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   ```
3. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment variables by creating a `.env` file in the `PyChat_api` folder:
   ```env
   SECRET_KEY=replace_with_a_django_secret_key
   GEMINI_API_KEY=your_google_gemini_api_key_here
   GEMINI_MODEL=gemini-2.0-flash
   ```
   You can copy the expected variable names from `PyChat_api/.env.example`.
5. Apply database migrations:
   ```bash
   python manage.py migrate
   ```
6. Start the Django development server:
   ```bash
   python manage.py runserver
   ```
   *The backend will be available at `http://127.0.0.1:8000`.*

### 2. Frontend Setup (`PyChat_app`)

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd PyChat_app
   ```
2. Install the Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will typically be available at `http://localhost:5173`.*

## License

Add a `LICENSE` file before publishing a formal license for this project.
