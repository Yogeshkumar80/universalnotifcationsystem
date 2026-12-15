# Universal Notification Management System

> A production-ready, full-stack multi-channel notification platform where administrators manage, edit, toggle, and test **WhatsApp**, **Email**, and **Web Push** notifications from a single unified screen without needing to visit external provider dashboards.

---

## 📑 Table of Contents
1. [Project Overview & Architecture](#project-overview--architecture)
2. [Folder Structure](#folder-structure)
3. [Quick Start (Local Development)](#quick-start-local-development)
4. [Deployment Guides](#deployment-guides)
   - [Backend on Render](#backend-on-render)
   - [Frontend on Vercel](#frontend-on-vercel)
5. [Environment Variables Reference](#environment-variables-reference)
6. [Supported Triggers & Channels](#supported-triggers--channels)
7. [Conceptual Overview](#7-conceptual-overview)
8. [End-to-End Walkthrough Script for Video Demo](#end-to-end-walkthrough-script-for-video-demo)

---

## 1. Project Overview & Architecture

The system allows administrators to control multi-channel communications from a single table (Matrix):
- **Rows**: Trigger events (`Login`, `Logout`, `Not logged in for 1 day`, `Not logged in for 1 week`, `Password reset`, `Order placed`, plus custom triggers).
- **Columns**: Channels (`WhatsApp`, `Email`, `Web Push`).
- **Cells**: Individual channel template with instant on/off toggle, edit modal, and test-send capability.

### Graceful Fallback & Sandbox Mode
Users do not need paid or pre-approved WhatsApp / Postmark accounts to evaluate the project. Out of the box, the backend runs in **Sandbox Simulation Mode**:
- Logs full message payloads, formatted variables, and delivery outcomes in the database.
- Triggers real native browser notifications on your computer screen via Web Push.
- Adding credentials into `.env` immediately promotes individual channels to **Live API Delivery Mode**.

---

## 2. Folder Structure

```
.
├── backend/                             # Python + Django Backend (Render Ready)
│   ├── manage.py                        # Django CLI
│   ├── requirements.txt                 # Dependencies
│   ├── Procfile                         # Render WSGI runner (Gunicorn)
│   ├── render.yaml                      # Render Blueprint 1-click deploy
│   ├── .env.example                     # Environment variables template
│   ├── .env                             # Local active configuration
│   ├── notification_service/            # Core project settings
│   │   ├── settings.py                  # CORS, WhiteNoise, DRF, env loading
│   │   ├── urls.py                      # Main routing & root health check
│   │   └── wsgi.py
│   └── notifications/                   # Application module
│       ├── models.py                    # Trigger, NotificationTemplate, NotificationLog
│       ├── views.py                     # Triggers, Templates, Test-Send, Event Dispatcher
│       ├── services.py                  # WhatsApp Cloud API, Email, Web Push integrations
│       ├── serializers.py               # REST API serializers
│       ├── urls.py                      # API endpoints
│       ├── tests.py                     # Unit & integration test suite
│       └── management/commands/
│           └── seed_triggers.py         # Pre-seeds default triggers
│
├── frontend/                            # React + Vite Frontend (Vercel Ready)
│   ├── package.json                     # React 18, Lucide icons, Vite
│   ├── vite.config.js                   # Vite config
│   ├── vercel.json                      # Vercel SPA routing
│   ├── index.html                       # Entry HTML with typography
│   ├── public/
│   │   └── sw.js                        # Service Worker for browser Web Push
│   └── src/
│       ├── main.jsx                     # Root React mount
│       ├── App.jsx                      # Main controller & state management
│       ├── index.css                    # Modern design system & responsive table
│       ├── services/
│       │   └── api.js                   # Centralized backend API client
│       └── components/
│           ├── AdminTable.jsx           # 1-screen matrix table (rows/cols/cells)
│           ├── TemplateModal.jsx        # Edit template dialog with placeholders
│           ├── NewTriggerModal.jsx      # Add new trigger row dialog
│           ├── UserSimulator.jsx        # Website actions simulator (Login, Logout, etc.)
│           ├── ActivityFeed.jsx         # Real-time audit log of dispatches
│           ├── WebPushBanner.jsx        # Browser notification permission button
│           └── SandboxGuide.jsx         # On-screen concepts guide & API docs
│
└── README.md                            # Comprehensive project documentation
```

---

## 3. Quick Start (Local Development)

### Prerequisites
- Python 3.10+
- Node.js 18+

### Step 1: Start Backend (Django)
```bash
cd backend

# 1. Install dependencies
pip install -r requirements.txt

# 2. Run migrations
python manage.py migrate

# 3. Seed initial triggers & templates (Login, Logout, Inactivity, Order, etc.)
python manage.py seed_triggers

# 4. Start local development server
python manage.py runserver 127.0.0.1:8000
```
Backend API will be accessible at: `http://127.0.0.1:8000/`  
API Root: `http://127.0.0.1:8000/api/triggers/`

### Step 2: Start Frontend (React + Vite)
In a second terminal window:
```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start Vite server
npm run dev
```
Open your browser at: `http://localhost:5173/`

---

## 4. Deployment Guides

### Backend on Render
1. Push this project to GitHub.
2. Log into [Render.com](https://dashboard.render.com).
3. Click **New +** &rarr; **Blueprint** (or **Web Service**).
4. Point to your repository and set the **Root Directory** to `backend`.
5. Configuration:
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt && python manage.py migrate && python manage.py seed_triggers && python manage.py collectstatic --noinput`
   - **Start Command**: `gunicorn notification_service.wsgi:application`
6. Add your Environment Variables in Render Dashboard (see section below).

### Frontend on Vercel
1. Log into [Vercel.com](https://vercel.com).
2. Click **Add New** &rarr; **Project** &rarr; Import your GitHub repo.
3. Set **Root Directory** to `frontend`.
4. Framework preset: **Vite**.
5. Add Environment Variable:
   - `VITE_API_BASE_URL`: URL of your deployed Render backend (e.g. `https://your-backend.onrender.com/api`)
6. Click **Deploy**. Vercel will automatically build and deploy the SPA.

---

## 5. Environment Variables Reference

Create or edit `backend/.env`:

```ini
# Django Core
SECRET_KEY=your-secure-secret-key
DEBUG=False
ALLOWED_HOSTS=*
CORS_ALLOW_ALL_ORIGINS=True

# 1. WhatsApp Cloud API (Sandbox)
# Meta for Developers (developers.facebook.com)
WHATSAPP_ACCESS_TOKEN=your_test_token
PHONE_NUMBER_ID=your_test_phone_number_id
WHATSAPP_TEST_RECIPIENT=+15550192834

# 2. Email API
# Option A: Postmark (postmarkapp.com - free tier)
POSTMARKAPP_TOKEN=your_server_token
POSTMARK_FROM_EMAIL=notifications@yourdomain.com

# Option B: Brevo (brevo.com - 300/day free tier)
BREVO_API_KEY=

# Option C: Resend (resend.com - 3,000/mo free tier)
RESEND_API_KEY=

# 3. Web Push (OneSignal free tier)
ONESIGNAL_APP_ID=your_app_id
ONESIGNAL_REST_API_KEY=your_rest_api_key
```

When `WHATSAPP_TEST_RECIPIENT` is set, it overrides the recipient supplied by
the event or test-send request. Leave it blank to send to the recipient passed
by the caller.

*Note: If credentials are left blank, the system automatically uses graceful Sandbox Simulation with full browser Web Push support.*

---

## 6. Supported Triggers & Channels

### Pre-configured Triggers:
| Trigger Name | Event Key | When it fires |
|---|---|---|
| **Login** | `login` | User signs in on the website |
| **Logout** | `logout` | User signs out |
| **Not logged in for 1 day** | `not_logged_in_1_day` | User has not visited for 24 hours |
| **Not logged in for 1 week** | `not_logged_in_1_week` | User has not visited for 7 days |
| **Password reset** | `password_reset` | User asks to reset password |
| **Order placed** | `order_placed` | User completes a purchase |

### Channels:
- **WhatsApp**: Text messages via WhatsApp Cloud API (Meta Sandbox)
- **Email**: Transactional emails with subject + body via Postmark/Brevo/Resend
- **Web Push**: Desktop browser pop-up notifications via W3C Push / OneSignal

---

## 7. Conceptual Overview

### Q1: What is a trigger? Give 3 examples (not only login).
**Answer:**  
A trigger is an event, condition, or state change occurring on a website or application that automatically causes a notification to be sent. It acts as the "if this happens" condition in the notification pipeline.  
**3 Examples:**
1. **Order Placed**: Fires when a customer completes checkout to send confirmation details and order ID.
2. **User Inactivity (1 week)**: Fires when a user hasn't visited the website for 7 days to encourage re-engagement.
3. **Password Reset Requested**: Fires immediately when a user clicks "Forgot Password" to dispatch a security reset link or verification code.

### Q2: What are the three channels?
**Answer:**  
The three communication delivery methods are:
1. **WhatsApp**: Direct, instant mobile chat notifications sent via Meta's WhatsApp Cloud API.
2. **Email**: Formal transactional messages with custom subject line and body delivered to user inboxes via Postmark, Brevo, or Resend.
3. **Web Push**: Native pop-up notifications appearing directly on a user's desktop or laptop browser screen via Service Workers and the Web Push API.

### Q3: Why create templates in the admin panel instead of Postmark / WhatsApp sites?
**Answer:**  
- **Single Source of Truth**: Marketing and operations staff manage all customer communication from one unified interface without logging into three disparate third-party dashboards.
- **Simultaneous Multi-Channel Configuration**: An administrator can configure messaging for all 3 channels side-by-side in one row for any given trigger.
- **Unified On/Off Switches**: Channel toggles can be switched on or off centrally without modifying external vendor settings.
- **Consistent Dynamic Variables**: Placeholders like `{name}`, `{email}`, and `{order_id}` are handled and populated consistently across all channels.
- **Unified Audit Logging**: Every notification across all channels is recorded in a single centralized activity feed and database table.

### Q4: What is Web Push?
**Answer:**  
Web Push refers to browser-based notifications sent to desktop and laptop browsers using the W3C Push API and Service Workers. It allows websites to display native OS pop-up alert banners on a user's screen even if the website tab is minimized or in the background. *(Note: Web Push is distinct from native mobile push notifications which require native iOS/Android apps).*

---

## 8. End-to-End Walkthrough Script for Video Demo

When recording your walkthrough video demo, follow this sequence:

1. **Introduction (30 sec)**:
   - Introduce yourself and open the unified Admin Matrix table (`http://localhost:5173/`).
   - Point out the 1-screen matrix layout: Rows = Triggers, Columns = WhatsApp, Email, Web Push.
   - Click "Subscribe in Browser" at the top banner to enable live Web Push notifications.

2. **Test Send all 3 Channels for Login (1 min)**:
   - Locate the **Login** row.
   - Click **Test send** on the **WhatsApp** cell &rarr; Show success toast and log.
   - Click **Test send** on the **Email** cell &rarr; Show success toast.
   - Click **Test send** on the **Web Push** cell &rarr; Point out the real desktop notification pop-up on screen!

3. **Second Trigger (e.g. Order Placed) (45 sec)**:
   - Locate the **Order placed** row.
   - Click **Test send** across WhatsApp, Email, and Web Push.
   - Show how the message contains dynamic order variables (`{order_id}`, `{amount}`).

4. **Edit Template & Toggle (1 min)**:
   - Click **Edit** on the WhatsApp cell of **Login**.
   - Change the text to: `"Welcome back, {name}! Great to see you again today."`
   - Click **Save Template** &rarr; Notice immediate update in the cell.
   - Click the toggle switch on the **Email** column of Login to turn it **OFF**.
   - Scroll to the **Website Event Simulator** below and click **User Login**.
   - Show that WhatsApp and Web Push fired, while Email was skipped because its toggle was off!
   - Toggle Email back **ON** and fire again to show all 3 channels active.

5. **Review Activity Feed & Concepts Guide (45 sec)**:
   - Scroll to the **Notification Activity & Delivery Feed** at the bottom to show the audit trail with timestamps and channel status badges.
   - Click the **Concepts & Setup Guide** tab at the top to highlight the conceptual answers and API setup details.
