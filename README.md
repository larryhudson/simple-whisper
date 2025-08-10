# Simple Whisper Transcription App

A minimal web application built with Hono that allows users to upload audio files and transcribe them using OpenAI's Whisper API.

## Features

- **Web Interface**: Simple HTML form for audio file uploads
- **iOS Voice Recording**: File input supports direct voice recording on Safari iOS
- **OpenAI Whisper**: Automatic speech-to-text transcription
- **Copy & Download**: Easy copying to clipboard or download as text file
- **API Endpoint**: `/upload-api` for programmatic access
- **Minimal Design**: Clean interface with Times New Roman styling

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   - Copy `.env.example` to `.env`
   - Set your OpenAI API key:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3000
   ```

3. **Run the application**:
   ```bash
   npm run dev    # Development
   npm run build  # Build for production
   npm start      # Production
   ```

## Usage

### Web Interface
1. Visit `http://localhost:3000`
2. Upload an audio file (m4a, mp3, wav, etc.)
3. Click "Transcribe Audio"
4. Copy the result or download as text file

### API Endpoint
POST to `/upload-api` with multipart form data:

```bash
curl -X POST \
  -F "audio=@/path/to/audio.m4a" \
  http://localhost:3000/upload-api
```

Returns plain text transcription.

## Deployment

### PM2 Setup
1. Build the application: `npm run build`
2. Create PM2 config:
   ```json
   {
     "name": "simple-whisper",
     "script": "dist/index.js",
     "env": {
       "NODE_ENV": "production",
       "PORT": "3001"
     }
   }
   ```
3. Start with PM2: `pm2 start ecosystem.config.json`

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    auth_basic "Restricted";
    auth_basic_user_file /etc/nginx/.htpasswd;
    
    location / {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### SSL with Certbot
```bash
sudo certbot --nginx -d your-domain.com
```

### Basic Authentication
```bash
sudo htpasswd -c /etc/nginx/.htpasswd username
```

## File Structure

```
src/
├── index.ts          # Main application with routes
.env                  # Environment variables
.env.example          # Environment template
```

## Requirements

- Node.js 18+
- OpenAI API key
- Audio files in supported formats (m4a, mp3, wav, etc.)
