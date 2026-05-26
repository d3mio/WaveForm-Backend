# 🧠 WaveForm Backend: Neuromodulation & EEG Telemetry Server

<p align="center">
  <strong>The central REST API and real-time telemetry processing backend for the WaveForm Neuromodulation & Wellness Platform.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-v18%2B-339933?logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-v5-000000?logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/SerialPort-v13-blue" alt="SerialPort" />
  <img src="https://img.shields.io/badge/FFT-DSP-orange" alt="Fast Fourier Transform" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License" />
</p>

---

## 📖 Table of Contents
1. [Overview](#-overview)
2. [Key Features](#-key-features)
3. [System Architecture](#%EF%B8%8F-system-architecture)
4. [Environment Variables](#-environment-variables)
5. [Getting Started](#-getting-started)
6. [API Endpoints](#-api-endpoints)
7. [Deployment](#-deployment)
8. [License](#-license)

---

## 🔍 Overview
The **WaveForm Backend** handles database transactions, user sessions, mood logs, cognitive game scores, and real-time EEG telemetry streams. It connects directly to ESP32 microcontrollers over USB Serial or Bluetooth Classic SPP virtual ports, reads raw analog brainwave voltage data at 200Hz, executes Fast Fourier Transform (FFT) algorithms, and computes brainwave power spectral densities (Delta, Theta, Alpha, Beta, Gamma) in real time. It also features Gemini AI integration to analyze cognitive states and provide personalized feedback.

---

## ✨ Key Features
- **📊 Real-time EEG DSP (Digital Signal Processing):** Captures high-frequency data streams, removes noise, and computes FFT spectrums to derive power bands.
- **🔌 Hardware Telemetry Broker:** Discovers and auto-connects to paired Bluetooth Classic and USB Serial EEG monitors.
- **⚡ tDCS Stimulation Management:** Manages transcranial Direct Current Stimulation (tDCS) intensity limits, session settings, and security overrides.
- **🤖 Context-Aware AI Chat:** Exposes a secure Gemini API bridge that feeds the user's recent cognitive statistics and mood history to the model for highly personalized mental well-being advice.
- **🔒 JWT Authentication:** Fully secure signup, login, session state, and user profiles.
- **🎵 Wellness Sound Library:** Serves and manages curated audio streams for focus, sleep, and meditation.
- **📈 Mood & Activity Analytics:** Keeps track of daily mood ratings, gaming statistics, and challenges.

---

## ⚙️ System Architecture

```mermaid
graph TD
    Client[WaveForm Mobile App / Web Platform] -->|HTTP Requests| Express[Express API Router]
    Client -->|WebSockets/SSE| Stream[EEG Real-Time Stream Service]
    
    Express -->|Queries/Updates| MongoDB[(MongoDB Atlas)]
    Express -->|Inference/Prompts| Gemini[Gemini AI Engine]
    
    Hardware[ESP32 Hardware Core] -->|Raw EEG Serial / Bluetooth SPP| BT[BT & Serial Stream Service]
    BT -->|Raw Signal Data| DSP[FFT DSP Engine]
    DSP -->|Delta/Theta/Alpha/Beta/Gamma Bands| Stream
```

---

## 📝 Environment Variables
Create a `.env` file in the root folder with the following variables:

```ini
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
SERIAL_PORT=                  # Optional: specific USB serial port override
APP_URL=                      # Optional: backend tunnel URL for mobile debugging
NODE_ENV=development
GOOGLE_CLIENT_ID=             # Google OAuth client ID
```

---

## 🛠️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (either running locally or a MongoDB Atlas cloud URI)

### Installation
1. **Clone the repository:**
   ```bash
   git clone https://github.com/heruni99/WaveForm-Backend.git
   cd WaveForm-Backend
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Seed the audio database:**
   ```bash
   npm run seed
   ```
4. **Start the server:**
   - For development (with hot reload):
     ```bash
     npm run dev
     ```
   - For production:
     ```bash
     npm start
     ```
   *The server will run on `http://localhost:5001`.*

---

## 🚀 API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate user & get token

### EEG Telemetry (`/api/eeg`)
- `GET /api/eeg/devices` - Scan and list connected USB Serial EEG devices
- `GET /api/eeg/bt/devices` - Scan and list paired Bluetooth Classic EEG monitors
- `POST /api/eeg/bt/connect` - Connect to a specific Bluetooth EEG port
- `GET /api/eeg/stream` - Stream real-time processed FFT EEG bands
- `GET /api/eeg/session/weekly` - Get historical EEG trends

### Cognitive & Wellness Services
- `POST /api/ai/chat` - Chat with the AI helper populated with user's telemetry context
- `GET /api/sounds` - Get relaxing sound tracks
- `POST /api/mood` - Log current emotional status and details

---

## 📦 Deployment
The server contains a `vercel.json` file config.
You can deploy easily with the Vercel CLI:
```bash
npm install -g vercel
vercel
```

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
