# WaveForm Backend

## Prerequisites
- Node.js installed
- MongoDB installed and running locally on port 27017

## Setup
1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Start MongoDB locally.
3.  Seed the database with sounds:
    ```bash
    node src/scripts/seedSounds.js
    ```
4.  Start the server:
    ```bash
    npm start
    ```
    Or for development with auto-reload:
    ```bash
    npm run dev
    ```

## API Endpoints
- `GET /api/sounds` - Get all sounds
- `POST /api/sounds` - Add a new sound (JSON body: `{ title, category, url, image, duration, isPremium }`)

## Static Files
Sounds are served from `public/sounds`.
Example: `http://localhost:5000/sounds/nature/rain.mp3`
