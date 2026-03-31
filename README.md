# 🧠 EmoSense — Text-Based Emotion Detection System

> Real-time emotion intelligence from Telegram groups, powered by NLP, Deep Learning (BERT/GRU/LSTM), Java Spring Boot, and React.

---

## 📐 System Architecture

```
┌─────────────────┐     Messages      ┌──────────────────────┐
│  Telegram Groups │ ──────────────▶  │  Spring Boot Backend  │
│  (Multiple)      │                  │  (Java 17, Port 8080) │
└─────────────────┘                   └──────────┬───────────┘
                                                  │
                               ┌──────────────────┼──────────────────┐
                               │                  │                  │
                        ┌──────▼──────┐   ┌───────▼──────┐  ┌──────▼──────┐
                        │  ML Service  │   │   H2/MySQL   │  │  WebSocket  │
                        │  (Python,    │   │   Database   │  │  /topic/msg │
                        │   Port 8001) │   └──────────────┘  └──────┬──────┘
                        │  BERT Model  │                             │
                        └─────────────┘                      ┌──────▼──────┐
                                                              │   React UI  │
                                                              │  Port 5173  │
                                                              └─────────────┘
```

---

## 📁 Project Structure

```
emotion-dashboard/
├── backend/                          # ← Java Spring Boot
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/emotiondetect/
│       │   ├── EmotionDetectionApplication.java
│       │   ├── model/
│       │   │   ├── Message.java           # Analyzed message entity
│       │   │   ├── TelegramGroup.java     # Tracked Telegram group
│       │   │   └── TelegramMember.java    # Group member
│       │   ├── repository/
│       │   │   ├── MessageRepository.java
│       │   │   ├── TelegramGroupRepository.java
│       │   │   └── TelegramMemberRepository.java
│       │   ├── service/
│       │   │   ├── TelegramBotService.java      # Bot + message listener
│       │   │   ├── EmotionAnalysisService.java  # NLP engine
│       │   │   └── DashboardService.java        # Analytics aggregation
│       │   ├── controller/
│       │   │   └── DashboardController.java     # REST API
│       │   └── config/
│       │       ├── WebSocketConfig.java         # Real-time push
│       │       └── SecurityConfig.java          # CORS + Security
│       └── resources/
│           └── application.properties
│
├── frontend/                         # ← React + Tailwind
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                   # Router + Sidebar
│       ├── index.css
│       ├── utils/
│       │   ├── api.js                # Axios API calls
│       │   └── emotions.js           # Emotion constants/helpers
│       ├── hooks/
│       │   └── useWebSocket.js       # STOMP WebSocket hook
│       ├── components/
│       │   ├── StatCard.jsx          # KPI stat tile
│       │   ├── MessageCard.jsx       # Message with emotion badge
│       │   ├── EmotionDonutChart.jsx # Recharts donut
│       │   ├── TrendChart.jsx        # Recharts line chart
│       │   └── PageHeader.jsx        # Page title bar
│       └── pages/
│           ├── Dashboard.jsx         # Main overview
│           ├── Messages.jsx          # Live message feed + search
│           ├── Groups.jsx            # Telegram group cards
│           └── Analyze.jsx           # Manual text analyzer
│
└── ml_service/                       # ← Python FastAPI (optional)
    └── main.py                       # BERT + keyword fallback
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| Python | 3.9+ (optional, for ML service) |

---

### Step 1 — Create your Telegram Bot

1. Open Telegram and search for **@BotFather**
2. Send `/newbot`
3. Follow prompts → choose a name and username
4. Copy the **bot token** (format: `123456789:ABCdef...`)

---

### Step 2 — Configure the Backend

Edit `backend/src/main/resources/application.properties`:

```properties
# Paste your bot token here
telegram.bot.token=123456789:YOUR_ACTUAL_TOKEN_HERE
telegram.bot.username=YourBotUsername
```

---

### Step 3 — Start the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend starts at → **http://localhost:8080**

H2 Console (dev DB) → **http://localhost:8080/h2-console**

---

### Step 4 — Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Dashboard → **http://localhost:5173**

---

### Step 5 — Start the ML Service (Optional but Recommended)

```bash
cd ml_service
pip install fastapi uvicorn transformers torch textblob
uvicorn main:app --port 8001 --reload
```

> Without the ML service, the backend uses a keyword-based fallback.
> With it, BERT (bhadresh-savani/bert-base-uncased-emotion) is used automatically.

---

### Step 6 — Add Bot to a Telegram Group

1. Open any Telegram group (or create one)
2. Add your bot as a member
3. Send `/start` in the group
4. Every message in the group is now analyzed live on your dashboard! 🎉

---

## 🔌 REST API Reference

Base URL: `http://localhost:8080/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/dashboard` | Full dashboard summary (KPIs, emotion breakdown, recent messages) |
| `GET` | `/emotions/trend?days=7` | Emotion trend data (7/14/30 days) |
| `GET` | `/groups` | All tracked Telegram groups with stats |
| `GET` | `/messages?page=0&size=20` | Paginated message list |
| `GET` | `/messages/search?q=keyword` | Full-text message search |
| `POST` | `/analyze` | Manually analyze text `{ "text": "...", "username": "..." }` |
| `GET` | `/health` | Health check |

---

## 🧠 Emotion Model

7 emotion classes detected:

| Emotion | Color | Keywords |
|---------|-------|---------|
| 😊 Happiness | Amber | happy, joy, excited, amazing… |
| 😢 Sadness | Blue | sad, crying, hopeless, lonely… |
| 😠 Anger | Rose | angry, rage, furious, hate… |
| 😨 Fear | Purple | scared, anxious, terrified… |
| 😲 Surprise | Cyan | shocked, wow, unexpected… |
| 🤢 Disgust | Lime | disgusting, gross, vile… |
| 😐 Neutral | Slate | (default when no keywords match) |

**Algorithms** (as per your research paper):
- **BERT** — Bidirectional Encoder Representations from Transformers (via ML service)
- **GRU** — Gated Recurrent Unit (extendable)
- **LSTM** — Long Short-Term Memory (extendable)

---

## 🗄️ Database

### Development (H2 in-memory, auto-configured)
No setup needed — starts automatically.

### Production (MySQL)
Edit `application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/emotion_detection
spring.datasource.username=root
spring.datasource.password=yourpassword
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
```

Create the database:
```sql
CREATE DATABASE emotion_detection CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## 🔴 WebSocket (Real-time)

The dashboard connects via STOMP over SockJS to receive live message updates:

```
ws://localhost:8080/ws
Subscribe: /topic/messages
```

Each event payload:
```json
{
  "id": 42,
  "text": "I'm so happy today!",
  "username": "john_doe",
  "emotion": "HAPPINESS",
  "confidence": 0.87,
  "sentiment": "POSITIVE",
  "sentimentScore": 0.75,
  "chatName": "My Group",
  "createdAt": "2024-03-15T10:30:00"
}
```

---

## 🌐 Dashboard Pages

| Page | Route | Description |
|------|-------|-------------|
| **Dashboard** | `/` | KPIs, donut chart, trend line, live feed |
| **Messages** | `/messages` | Filterable, searchable, live-updating message list |
| **Groups** | `/groups` | All Telegram groups with emotion distribution |
| **Analyzer** | `/analyze` | Manual text emotion analysis with radar chart |

---

## 📦 Production Build

```bash
# Frontend
cd frontend
npm run build         # outputs to dist/

# Backend
cd backend
mvn clean package     # outputs to target/emotion-detection-backend-1.0.0.jar
java -jar target/emotion-detection-backend-1.0.0.jar
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | Java 17, Python 3.9+ |
| Framework | Spring Boot 3.2, FastAPI |
| Frontend | React 18, Vite, Tailwind CSS, Recharts |
| Database | H2 (dev), MySQL (prod) |
| Real-time | WebSocket (STOMP + SockJS) |
| ML/NLP | BERT (HuggingFace), keyword fallback |
| Bot | Telegram Bot API (TelegramBots 6.9) |
| Build | Maven 3.8, npm |

---

## 🔧 Troubleshooting

**Bot not receiving messages?**
- Ensure the token in `application.properties` is correct
- Make sure the bot is added to the group as a **member** (not just contacted)
- For supergroups, the bot may need admin rights to read messages

**Frontend shows "API Offline"?**
- Confirm backend is running on port 8080
- Check CORS settings in `SecurityConfig.java`

**ML Service not connecting?**
- This is optional. The backend auto-falls back to keyword analysis.
- Verify `ml.service.url=http://localhost:8001` in properties

**H2 Console not loading?**
- Access at: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:emotiondb`
- Username: `sa`, Password: (empty)
#   e m o t i o n - s e n s e - w o r k i n g  
 