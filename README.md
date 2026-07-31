# AI Study Mate

AI Study Mate is a premium, locally-hosted web interface for interacting with Large Language Models (LLMs) via **Ollama**. It features a modern, glassmorphic dark theme and supports both text conversations and image uploads (multimodal support).

Since it runs entirely on your local machine, your data remains private and secure.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your machine:

1. **[Node.js](https://nodejs.org/)** (v18 or higher recommended)
2. **[Ollama](https://ollama.com/)** (To run the AI models locally)

---

## 🚀 Setup & Installation

### 1. Start Ollama with CORS Enabled
Because this is a web application running in a browser, it needs permission to talk to your local Ollama API. You must start your Ollama server with CORS (Cross-Origin Resource Sharing) enabled.

Open a new terminal and run:

**On Linux / macOS:**
```bash
OLLAMA_ORIGINS="*" ollama serve
```

**On Windows (PowerShell):**
```powershell
$env:OLLAMA_ORIGINS="*"
ollama serve
```

### 2. Download a Model
If you haven't already, open another terminal and pull a model you want to use (e.g., Gemma):
```bash
ollama run gemma
```
*(You can close it after it finishes downloading. The UI will automatically detect all downloaded models).*

### 3. Install Project Dependencies
Navigate to the root of this project and install the necessary Node packages:
```bash
npm install
```

---

## 💻 Running the Application

Once Ollama is running in the background and dependencies are installed, start the development server:

```bash
npm run dev
```

Open your browser and navigate to the URL provided in your terminal (usually **http://localhost:5173**).

---

## ✨ Features
- **Auto-Model Detection:** Automatically fetches and lists all AI models you have installed on Ollama.
- **Multimodal Support:** Click the image icon to upload pictures and ask questions about them (Note: requires a multimodal model like `llava`).
- **Real-time Streaming:** Answers stream in instantly, token-by-token.
- **Premium UI:** Glassmorphism, smooth animations, and a distraction-free dark mode.
