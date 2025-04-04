# TikTok Transcriber - Project Overview

## Project Description
TikTok Transcriber is a web application that allows users to convert TikTok video content into readable text. It leverages advanced AI capabilities to not only transcribe the speech from videos but also analyze and format the content into meaningful, structured information.

## Value Proposition
- **Accessibility**: Makes TikTok content accessible to users who prefer or need text-based formats
- **Content Analysis**: Automatically categorizes content and extracts key insights
- **Searchable Archive**: Saves transcription history for future reference
- **Information Structure**: Transforms casual speech into well-organized, formatted content
- **Easy Sharing**: Simple tools to copy, download, or share transcriptions

## Core Features

### 1. TikTok Video Transcription
- Accepts TikTok URLs through a user-friendly interface
- Downloads videos and extracts audio using yt-dlp and ffmpeg
- Transcribes audio using AssemblyAI's speech-to-text technology
- Robust error handling for various TikTok URL formats and edge cases

### 2. AI-Powered Content Analysis
- Uses Google's Gemini AI to analyze transcription content
- Automatically identifies content type (Tutorial, Review, List, etc.)
- Extracts key takeaways and important points
- Generates content tags for better organization
- Creates formatted, structured text optimized for readability

### 3. Fallback Formatting System
- Local fallback formatter when AI services are unavailable
- Pattern recognition to identify content types without external AI
- Rule-based formatting for consistent output quality
- Extraction of key elements from raw transcription

### 4. Transcription Management
- History view of all past transcriptions
- Ability to reuse previous transcriptions
- Copy, download, and share functionality
- View both original and formatted versions side-by-side

### 5. User Interface
- Clean, responsive design that works on mobile and desktop
- Tab system to switch between original and formatted views
- Tag-based labeling of content types
- Loading states and error handling for smooth user experience

## Technical Architecture

### Frontend (React/TypeScript)
- **React Components**: Modular UI components for various features
- **TanStack Query**: For data fetching and state management
- **ShadcnUI/Tailwind**: For styling and UI components
- **Responsive Design**: Mobile-friendly interface

### Backend (Node.js/Express)
- **API Endpoints**: RESTful endpoints for transcription services
- **Video Processing**: Tools to extract audio from TikTok videos
- **AI Integration**: Integration with AssemblyAI and Google Gemini
- **Error Handling**: Robust error management with fallbacks

### Database (PostgreSQL via Supabase)
- **Schema**: Stores transcription data, content analysis, and metadata
- **Storage Interface**: Abstract storage layer for database operations

### External Services
- **AssemblyAI**: For speech-to-text transcription
- **Google Gemini**: For content analysis and formatting
- **Supabase**: For database storage

## Data Flow
1. User submits TikTok URL via the interface
2. Backend downloads video and extracts audio
3. Audio is sent to AssemblyAI for transcription
4. Raw transcription is processed by Google Gemini for content analysis
5. Formatted results are returned to the frontend and stored in the database
6. User can view, copy, download, or share the results

## Technologies Used
- **Frontend**: React, TypeScript, TanStack Query, Tailwind CSS, ShadcnUI
- **Backend**: Node.js, Express, yt-dlp, ffmpeg
- **AI Services**: AssemblyAI API, Google Gemini API
- **Database**: PostgreSQL (via Supabase)
- **DevOps**: Replit for hosting and development

## Security and Performance
- API key management for external services
- URL validation to prevent injection attacks
- Efficient processing pipeline with proper cleanup
- Fallback mechanisms for service disruptions

## Future Enhancement Potential
- User authentication for personalized history
- Advanced filtering and organization of transcription history
- Batch processing of multiple TikTok URLs
- Additional formatting options and export formats
- Social sharing integration
- Integration with other video platforms beyond TikTok