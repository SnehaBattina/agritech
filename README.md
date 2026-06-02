# 🌱 AgriTech Agents — Full Stack Web Application

An educational platform connecting **Space Weather** with **Modern Agriculture** using React, Node.js, and MySQL.

---

## 📁 Project Structure

```
agritech/
├── database.sql          ← MySQL setup script (run this first!)
├── client/               ← React frontend (port 3000)
│   ├── package.json
│   └── src/
│       ├── App.js
│       ├── index.js
│       ├── index.css
│       ├── context/AuthContext.js
│       ├── components/Navbar.js
│       └── pages/
│           ├── HomePage.js
│           ├── SpaceWeatherPage.js
│           ├── AgriculturePage.js
│           ├── GamesPage.js
│           ├── QuizPage.js
│           ├── TractorPage.js
│           ├── NASADataPage.js
│           ├── LoginPage.js
│           └── RegisterPage.js
└── server/               ← Node.js backend (port 5000)
    ├── package.json
    ├── index.js
    ├── .env
    ├── config/db.js
    ├── middleware/auth.js
    ├── controllers/
    │   ├── authController.js
    │   ├── gameController.js
    │   └── nasaController.js
    └── routes/
        ├── auth.js
        ├── game.js
        └── nasa.js
```

---

## 🚀 STEP-BY-STEP SETUP & EXECUTION

### Prerequisites
Make sure you have these installed:
- **Node.js** v16 or higher → https://nodejs.org
- **MySQL** v8.0 or higher → https://dev.mysql.com/downloads/
- **npm** (comes with Node.js)

Check your versions:
```bash
node --version
npm --version
mysql --version
```

---

### STEP 1: Setup the MySQL Database

Open your MySQL client (MySQL Workbench, terminal, or XAMPP):

```bash
# If using terminal:
mysql -u root -p

# Then inside MySQL, run:
source /path/to/agritech/database.sql
```

**OR** in MySQL Workbench:
1. Open MySQL Workbench
2. Connect to your local MySQL server
3. Go to File → Open SQL Script
4. Select `database.sql`
5. Click the ⚡ Execute button

You should see: `Database setup complete!`

---

### STEP 2: Configure the Server Environment

Open `server/.env` and update your MySQL password:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE   ← Change this!
DB_NAME=agritech_db
JWT_SECRET=agritech_jwt_secret_key_change_in_production
NASA_API_KEY=DEMO_KEY
CLIENT_URL=http://localhost:3000
```

**To get a free NASA API key (optional but recommended):**
1. Go to https://api.nasa.gov
2. Click "Generate API Key"
3. Replace `DEMO_KEY` with your key in `.env`

---

### STEP 3: Install Server Dependencies

```bash
cd agritech/server
npm install
```

---

### STEP 4: Install Client Dependencies

```bash
cd agritech/client
npm install
```

---

### STEP 5: Start the Backend Server

```bash
# In the server/ directory:
cd agritech/server
npm run dev       # Development mode (auto-restart)
# OR
npm start         # Production mode
```

You should see:
```
✅ MySQL connected successfully
🚀 AgriTech server running on http://localhost:5000
📡 API available at http://localhost:5000/api
```

---

### STEP 6: Start the React Frontend

Open a **new terminal window**:

```bash
# In the client/ directory:
cd agritech/client
npm start
```

The browser will automatically open: **http://localhost:3000**

---

## 🎮 How to Use the Application

### Home Page
- See an overview of the entire project
- Navigate to any section via the top navbar

### Space Weather Section
- Learn about Solar Flares, CMEs, Geomagnetic Storms
- Understand the Kp Index scale

### Modern Agriculture Section
- See which farming technologies are at risk
- Learn protection strategies

### Games Section
1. Click **"Games"** in the navbar
2. **Register** a new account or **Login**
   - Demo: username `demo_student`, password `demo123`
3. Select **Game Type**:
   - ❓ **Space Quiz** — Answer 5 multiple-choice questions
   - 🚜 **Tractor Simulation** — Make decisions during solar storm events
4. Select **Difficulty**: Easy / Medium / Hard / Very Hard
5. Click **"Start"** and play!
6. Get your **scorecard** with grade (A+ to F) after completing

### NASA Data Section
- View real-time solar flare data (last 30 days)
- See geomagnetic storm measurements
- NASA Astronomy Picture of the Day
- Overview dashboard with farming impact assessment

---

## 🔧 API Endpoints Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/profile` | Get user profile (auth required) |

### Game
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/game/quiz/questions?difficulty=easy&limit=5` | Get quiz questions |
| GET | `/api/game/tractor/scenarios?difficulty=easy` | Get tractor scenarios |
| POST | `/api/game/session/start` | Start game session |
| POST | `/api/game/quiz/answer` | Submit quiz answer |
| POST | `/api/game/tractor/decision` | Submit tractor decision |
| POST | `/api/game/session/complete` | End session + get scorecard |
| GET | `/api/game/leaderboard` | Get top scores |
| GET | `/api/game/history` | Get user game history |

### NASA Data
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/nasa/solar-flares` | Solar flare events (last 30 days) |
| GET | `/api/nasa/geomag-storms` | Geomagnetic storms |
| GET | `/api/nasa/apod` | Astronomy Picture of the Day |
| GET | `/api/nasa/space-weather-summary` | Current space weather summary |

---

## 🐛 Troubleshooting

### MySQL Connection Error
```
❌ MySQL connection failed: Access denied for user 'root'@'localhost'
```
→ Check your `DB_PASSWORD` in `server/.env`

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
→ Kill the process: `npx kill-port 5000`
→ Or change `PORT` in `.env`

### React "Cannot find module"
→ Make sure you ran `npm install` in the `client/` folder

### NASA API Returns No Data
→ The app uses mock data as fallback — this is normal with the DEMO_KEY
→ Get a free key at https://api.nasa.gov for real data

### CORS Error in Browser
→ Make sure server is running on port 5000
→ Check `CLIENT_URL=http://localhost:3000` in `.env`

---

## 🛠️ Modifying the Application

### Add More Quiz Questions
Run this SQL to add questions:
```sql
USE agritech_db;
INSERT INTO quiz_questions (question, option_a, option_b, option_c, option_d, correct_option, difficulty, category, explanation, points)
VALUES ('Your question?', 'Option A', 'Option B', 'Option C', 'Option D', 'a', 'easy', 'space_weather', 'Explanation here', 10);
```

### Add More Tractor Scenarios
```sql
USE agritech_db;
INSERT INTO tractor_scenarios (title, description, event_type, option_a, option_b, option_c, correct_option, explanation, difficulty, points)
VALUES ('Scenario Title', 'Scenario description...', 'event_type', 'Option A', 'Option B', 'Option C', 'a', 'Explanation...', 'medium', 30);
```

### Change Color Theme
Edit `client/src/index.css` — change the CSS variables at the top:
```css
:root {
  --neon-green: #00ff88;   /* Primary accent */
  --neon-blue: #00cfff;    /* Secondary accent */
  --space-dark: #050a1a;   /* Background */
}
```

---

## 📦 Technologies Used

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MySQL 8 |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| API | NASA DONKI API |
| HTTP Client | Axios |
| Styling | Pure CSS with CSS Variables |

---

## 🎓 For Viva/Presentation

**One-line summary:**
> "AgriTech Agents is an interactive educational web platform that connects real NASA space weather data with modern agricultural technology, featuring simulation games and quizzes to help students understand how solar storms affect precision farming."

**Tech stack answer:**
> "We used React for the frontend with React Router for navigation, Node.js with Express for the REST API backend, MySQL for storing users and game scores, and JWT for secure authentication. We fetch live data from NASA's DONKI API."
