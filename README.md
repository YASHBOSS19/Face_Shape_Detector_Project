# 🕶️ Virtual Style Studio: AI Face Shape Detector & Styling Assistant

Welcome to the **Virtual Style Studio**, an elegant, full-stack application that analyzes face shapes in real-time and provides highly personalized styling recommendations for **hairstyles, beard styles, and eyewear (glasses)**. 

Powered by **FastAPI** on the backend and **React 19 with Tailwind CSS v4** on the frontend, the core AI analysis uses the state-of-the-art **Gemini 2.5 Flash** model to analyze facial structures with elite-level precision.

---

## 📸 Overview & Architecture

Virtual Style Studio leverages modern web cameras or image uploads to scan your face. The backend server forwards the image to Gemini 2.5 Flash, which runs anatomical calculations (ratio of face length to width, width comparisons of jaw/cheekbones/forehead) and returns a complete, curated styling playbook.

```mermaid
graph TD
    A[React Frontend] -->|Webcam Capture / Upload| B[FastAPI Backend]
    B -->|Image Bytes + Schema| C[Gemini 2.5 Flash API]
    C -->|Structured JSON Output| B
    B -->|VirtualStyleStudioResult JSON| A
    A -->|Render Playbook| D[Interactive Dashboard & Recommendations]
```

---

## ✨ Features

- **🧠 Precise AI Face Shape Detection**: Recognizes 6 distinct shapes: *Oval*, *Round*, *Square*, *Heart*, *Diamond*, and *Oblong* using advanced multimodal capabilities.
- **💈 Curated Styling Playbook**: Delivers exactly **5 curated recommendations** per styling category (Hairstyles, Beard Styles, and Eyewear) with deep, shape-specific justifications.
- **📸 Flexible Input**: Supports live capturing via **Webcam** (with camera selection and countdown timer) or direct **Image Drag & Drop / Upload**.
- **📊 Interactive Metrics**: Renders face measurements (jaw width, face length, forehead width, cheekbone width) and confidence scores dynamically.
- **🕰️ Scan History**: Automatically saves your past styling profiles to local storage so you can easily review them later.
- **🎨 Premium, Vibrant Aesthetics**: A beautiful, fluid interface featuring glassmorphism, tailored HSL color palettes, responsive layouts, and interactive micro-animations.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 (TypeScript)
- **Bundler**: Vite
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React

### Backend
- **Framework**: FastAPI (Python 3.10+)
- **Server**: Uvicorn
- **AI Integration**: Google GenAI SDK (`google-genai` using `gemini-2.5-flash`)
- **JSON Validation**: Pydantic
- **Image Processing**: Pillow & Python-Multipart

---

## 🚀 Installation & Setup

Follow these steps to run both the frontend and backend servers locally.

### 1. Prerequisites
- **Python**: 3.10 or higher
- **Node.js**: 18.0 or higher
- **Gemini API Key**: Obtain one from [Google AI Studio](https://aistudio.google.com/)

---

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   # On Windows
   python -m venv venv
   venv\Scripts\activate

   # On macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure your environment variables:
   - Duplicate `.env.template` and name it `.env`.
   - Add your Gemini API key:
     ```env
     GEMINI_API_KEY="your_actual_api_key_here"
     PORT=8000
     HOST=127.0.0.1
     ```
5. Run the FastAPI development server:
   ```bash
   python main.py
   ```
   *The backend will be running at `http://127.0.0.1:8000`. You can explore the interactive API docs at `http://127.0.0.1:8000/docs`!*

---

### 3. Frontend Setup
1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
   *The web application will be running at `http://localhost:5173`!*

---

## 📦 Pushing to GitHub

Since this repository is fully configured locally with a root-level `.gitignore`, you can push it to your GitHub account easily.

1. Create a **New Repository** on your GitHub account (do **NOT** check "Add a README" or "Add a .gitignore").
2. Copy the HTTPS or SSH link, then open your terminal at the project root and run:
   ```bash
   # Add your GitHub repository as the remote
   git remote add origin <YOUR_GITHUB_REPOSITORY_URL>

   # Add the README to git
   git add README.md
   git commit -m "docs: add comprehensive README"

   # Push to the main branch
   git push -u origin main
   ```

---

## 🔒 Security & Best Practices
- **API Keys**: Never commit your `GEMINI_API_KEY` to GitHub. The root-level `.gitignore` is pre-configured to ignore all `.env` files.
- **Large Directories**: Virtual environment folders (`venv/`) and Node dependencies (`node_modules/`) are automatically excluded from the Git repository.

Made with 🕶️ and 🤖 in the Virtual Style Studio. Happy styling!
