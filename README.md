
# SignLearn – Accessible Live Classroom Platform

**Live Demo:** [View SignLearn](https://client-zeta-ashy-67.vercel.app/)

**GitHub:** [View Repository](https://github.com/bhoomika0412/SignLearn)

---

## Overview

SignLearn is a MERN-stack web application designed to make classroom learning more inclusive for students with hearing impairments.

- Bridges communication gaps between teachers and students through real-time classroom assistance.
- Converts teacher speech into readable captions and corresponding Indian Sign Language (ISL) visuals.
- Uses picture cards and visual learning resources to make concepts easier to understand.
- Provides an interactive classroom environment where students can communicate doubts and receive support.
- Offers teachers tools to manage classroom activities and support accessible learning.

## Key Features

- Developed a real-time classroom platform using React, Node.js, Express.js, and MongoDB.
- Integrated speech-to-text functionality using the Web Speech API.
- Implemented ISL sign playback using recorded clips and images.
- Added A–Z fingerspelling as a fallback for unavailable signs.
- Built keyword-based picture cards for visual learning.
- Enabled real-time doubt alerts and classroom interaction using Socket.IO.
- Implemented JWT authentication with role-based access.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Real-Time Communication:** Socket.IO
- **Authentication:** JWT, bcrypt
- **Other:** Web Speech API, Axios

## Installation

Clone the repository:

```bash
git clone https://github.com/bhoomika0412/SignLearn.git
cd SignLearn
```

### Backend Setup

```bash
cd server
npm install
npm run dev
```

Create a `.env` file inside the server folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
TEACHER_CODE=your_teacher_code
CLIENT_URL=http://localhost:5173
PORT=5000
```

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```
