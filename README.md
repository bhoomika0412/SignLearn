# 🤟 SignLearn – Accessible Live Classroom Platform

**SignLearn** is a full-stack web application designed to make classroom learning more accessible for students with hearing impairments. It converts teachers' speech into real-time captions, Indian Sign Language (ISL) visuals and picture cards, helping students understand lessons and participate in classroom activities.

The platform connects teachers and students through real-time communication, interactive sign-language learning, instant doubt alerts and personalized revision support.

🔗 **Live Demo:** [SignLearn](https://client-zeta-ashy-67.vercel.app)

🐛 **Report a Bug:** [GitHub Issues](https://github.com/bhoomika0412/SignLearn/issues)

---

## 🚀 Features

### 1. Real-Time Speech-to-Text
- Converts teacher speech into text using the Web Speech API.
- Displays live captions for students.
- Supports typed messages as an alternative to microphone input.
- Broadcasts classroom messages using Socket.IO.

### 2. Indian Sign Language (ISL) Visuals
- Displays recorded ISL sign clips for individual words.
- Plays signs in sentence order.
- Highlights the currently displayed word.
- Provides an interactive sign-learning experience.

### 3. Fingerspelling Fallback
- Uses A–Z Indian Sign Language alphabet clips.
- Spells words when corresponding sign clips or pictures are unavailable.
- Helps provide visual support for words outside the recorded vocabulary.

### 4. Interactive Keyword Cards
- Displays pictures for important words in a sentence.
- Provides short and simple explanations.
- Helps students understand concepts through visual learning.

### 5. Student Doubt Alert
- Students can select the **"Didn't Understand"** option.
- Immediately notifies the teacher about the confusion.
- Saves the misunderstood sentence to the student's revision list.

### 6. Revision Support
- Stores flagged classroom sentences in MongoDB.
- Allows students to revisit difficult concepts.
- Provides personalized revision support.

### 7. Teacher Dashboard
- Microphone-based speech input.
- Manual typing option.
- Demo lesson buttons.
- Real-time student confusion alerts.
- Classroom communication management.

### 8. Alphabet Chart
- Displays A–Z Indian Sign Language references.
- Helps students practise individual alphabet signs.

### 9. Recording Studio
- Allows teachers to record sign clips using a webcam.
- Records four-second sign videos.
- Downloads recordings with the appropriate file names.

### 10. User Authentication and Authorization
- Separate teacher and student accounts.
- Secure authentication using JWT.
- Password hashing using bcrypt.
- Server-side role-based access control.

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| Real-Time Communication | Socket.IO |
| Speech Recognition | Web Speech API |
| API Communication | Axios |
| Sign Video Storage | Local Public Assets |
| Hosting | Vercel (Frontend) |
| Version Control | Git & GitHub |

---

## ⚙️ How It Works

```text
Teacher Speaks / Types
          |
          v
   Speech Recognition
          |
          v
     Socket.IO Server
          |
          v
   Teacher Verification
          |
          v
  Broadcast to Classroom
          |
          v
    Student Dashboard
          |
    +-----+------+ 
    |     |      |
    v     v      v
 Captions ISL   Picture
         Signs   Cards
          |
          v
   Student Doubt Alert
          |
          v
    Teacher Notification
          |
          v
   MongoDB Revision List
```

### Sign Display Priority

For every word, the sign player follows this sequence:

1. **Sign Clip:** Plays the recorded ISL video if available.
2. **Picture:** Displays an associated picture if a sign clip is unavailable.
3. **Fingerspelling:** Uses A–Z alphabet clips as a fallback.

Common filler words such as "the", "is" and "with" are skipped where appropriate.

---

## 📁 Project Structure

```text
SignLearn/
│
├── client/
│   ├── public/
│   │   ├── signs/
│   │   │   ├── clips/          # Word-level ISL videos
│   │   │   ├── alphabet/       # A-Z alphabet sign videos
│   │   │   └── images/         # Keyword pictures
│   │   └── images/             # Application images
│   │
│   ├── scripts/
│   │   └── scanClips.mjs       # Scans and indexes sign clips
│   │
│   └── src/
│       ├── components/         # Reusable UI components
│       ├── context/            # Authentication context
│       ├── data/               # Lesson and sign data
│       ├── hooks/              # Custom React hooks
│       ├── pages/              # Application pages
│       ├── utils/              # Helper functions and API
│       └── socket.js           # Socket.IO client
│
└── server/
    ├── config/                 # Database configuration
    ├── models/                 # MongoDB models
    ├── routes/                 # REST API routes
    ├── sockets/                # Real-time classroom events
    ├── utils/                  # Backend utilities
    ├── auth.js                 # Authentication and JWT middleware
    └── server.js               # Backend entry point
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/bhoomika0412/SignLearn.git
```

### 2. Navigate to the Project Folder

```bash
cd SignLearn
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
TEACHER_CODE=your_teacher_code
CLIENT_URL=http://localhost:5173
PORT=5000
```

### 5. Start the Backend Server

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

Health Check:

`http://localhost:5000/health`

### 6. Install Frontend Dependencies

Open another terminal from the project root.

```bash
cd client
npm install
```

### 7. Configure Frontend Environment Variables

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### 8. Start the Frontend

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

### 9. Access the Application

1. Open the application in Google Chrome or Microsoft Edge.
2. Register a teacher account using the teacher registration code.
3. Register a student account in another browser or incognito window.
4. Start a classroom session.
5. Send a sentence using speech or text.
6. Explore captions, ISL visuals and keyword cards.
7. Test the student doubt alert and revision functionality.

> **Note:** Never upload `.env` files or expose database credentials, JWT secrets or API keys on GitHub.

---

## 📚 Adding Sign Clips and Pictures

SignLearn supports adding new sign-language videos and keyword pictures.

| Content | Directory | Naming Convention |
|---|---|---|
| Word Sign Clips | `client/public/signs/clips/` | `heart.webm` |
| Alphabet Clips | `client/public/signs/alphabet/` | `letter_a.webm` to `letter_z.webm` |
| Keyword Pictures | `client/public/signs/images/` | `lung.jpg` |

### Update Sign Clip Index

After adding new clips, execute:

```bash
cd client
npm run clips
```

This scans the clip directories and identifies available and missing sign clips.

### Record Sign Clips

1. Log in using a teacher account.
2. Navigate to `/record`.
3. Allow webcam access.
4. Record the sign using the built-in recording studio.
5. Download the generated video with its appropriate file name.

**Accuracy Note:** Sign clips should be verified against the official ISLRTC dictionary or by a fluent ISL user before being used in real classroom environments.

---

## 🔒 Security

- Passwords are hashed using bcrypt.
- JWT-based authentication protects user access.
- Socket.IO connections require valid authentication tokens.
- Server-side role verification restricts teacher and student actions.
- User identity is obtained from verified authentication tokens.
- Classroom messages are delivered only to authorized rooms.
- Environment variables protect sensitive configuration details.

---

## ⚠️ Known Limitations

- Currently supports a limited vocabulary focused on Human Body and Health.
- Uses word-level signs instead of complete sentence-level ISL grammar.
- Speech recognition requires Chrome or Edge, internet connectivity and microphone permission.
- Sign accuracy depends on the quality and verification of available clips.
- Automated testing, rate limiting and email verification are not yet implemented.

---

## 🎯 Future Enhancements

- [ ] Expand the ISL vocabulary with educator-reviewed sign clips.
- [ ] Implement sentence-level ISL using an animated avatar.
- [ ] Introduce sign recognition for student responses.
- [ ] Add Kannada and Hindi speech input.
- [ ] Develop teacher analytics to identify frequently misunderstood sentences.
- [ ] Integrate AI-assisted lesson preparation.
- [ ] Generate quizzes from missed sentences.
- [ ] Conduct pilot testing with schools for deaf students.
- [ ] Integrate with Google Classroom.
- [ ] Improve authentication security and automated testing.

---

## 👩‍💻 Author

## Team

| Name | Role |
|---|---|
| Bhoomika M | Developer |
| Aishwarya B | Developer |



---

## 📄 License

This project is released under the MIT License. See the `LICENSE` file for details.

---

⭐ **If you like this project, consider giving it a star on GitHub!**

💙 *Built to make every classroom more accessible, inclusive and interactive.*
