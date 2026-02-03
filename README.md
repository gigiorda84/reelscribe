# ReelScribe

A Next.js web app that extracts transcripts from Instagram reels. Users authenticate with Google, select a Google Sheet containing reel links, and the app transcribes the audio using OpenAI's Whisper API, writing results back to the sheet.

## Prerequisites

- Node.js 18+
- `yt-dlp` installed on your system
- Google Cloud Console project with OAuth credentials
- OpenAI API key

## Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Install yt-dlp:

```bash
# macOS
brew install yt-dlp

# or via pip
pip install yt-dlp
```

3. Set up Google Cloud Console:

   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable the Google Sheets API and Google Drive API
   - Create OAuth 2.0 credentials (Web application)
   - Add `http://localhost:3000/api/auth/callback/google` to authorized redirect URIs
   - Copy the Client ID and Client Secret

4. Create a `.env.local` file:

```bash
cp .env.example .env.local
```

5. Fill in your environment variables in `.env.local`:

```
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
OPENAI_API_KEY=your-openai-api-key
```

Generate a NextAuth secret:
```bash
openssl rand -base64 32
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Sign in with your Google account
2. Select a Google Sheet containing Instagram reel URLs
3. Map the columns:
   - Select which column contains the reel links
   - Select which column should receive the transcripts
4. Click "Start Processing" to begin transcription
5. Watch as transcripts are added to your sheet

## Google Sheet Format

Your sheet should have:
- A column with Instagram reel URLs (e.g., `https://www.instagram.com/reel/ABC123/`)
- An empty column where transcripts will be written

Example:
| Reel URL | Transcript |
|----------|------------|
| https://www.instagram.com/reel/ABC123/ | (will be filled) |
| https://www.instagram.com/reel/DEF456/ | (will be filled) |

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Auth**: NextAuth.js with Google OAuth
- **Styling**: Tailwind CSS
- **Google Sheets**: googleapis npm package
- **Reel Download**: yt-dlp
- **Transcription**: OpenAI Whisper API

## Notes

- Instagram may rate-limit requests with heavy usage
- Audio files are temporarily stored and deleted after processing
- Processing happens sequentially to respect API limits
