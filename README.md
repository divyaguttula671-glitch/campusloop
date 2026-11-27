# CampusLoop — Student Resource Exchange Platform

> **Tagline:** *"Share more. Waste less."*  
> A trusted, full-stack college resource-sharing ecosystem connecting students to borrow, exchange, and donate textbooks, scientific calculators, engineering drafters, lab equipment, and revision notes.

---

## 🌟 1. Project Vision

College students frequently purchase expensive textbooks, scientific calculators, engineering drawing instruments, and lab kits that other students on the same campus already own but rarely use after a single semester.

**CampusLoop** solves this through a dedicated, student-first platform designed to:
- **Save Money:** Eliminate unnecessary out-of-pocket costs for one-semester items.
- **Reduce Waste:** Circular economy for educational resources on college campuses.
- **Build Peer Collaboration:** Connect juniors and seniors across academic departments.

---

## 🚀 2. Technology Stack

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS with custom emerald brand identity
- **Routing:** React Router DOM (v6)
- **Forms & Validation:** React Hook Form with Zod schema validation
- **Icons:** Lucide React
- **Notifications:** React Hot Toast
- **Testing:** Vitest, React Testing Library, and `@testing-library/jest-dom`

### Backend
- **Runtime:** Node.js (v18+) with Express.js
- **Database ODM:** Mongoose (MongoDB Atlas / local MongoDB / auto in-memory fallback)
- **Authentication:** JWT with secure HTTP-only cookies and bcrypt password hashing
- **Security:** Helmet security headers, CORS origin protection, express-rate-limit
- **File Uploads:** Multer with local disk storage and optional Cloudinary cloud storage
- **API Testing:** Jest and Supertest with MongoDB Memory Server

---

## 📁 3. Project Structure

```
campusloop/
├── package.json               # Root scripts (install, run dev concurrently, tests)
├── .gitignore
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   ├── .env
│   └── src/
│       ├── assets/
│       ├── components/        # Navbar, Footer, ResourceCard, Modals, Badges
│       ├── context/           # AuthContext (session, login, register, demo auth)
│       ├── layouts/           # RootLayout with Toaster & responsive navigation
│       ├── pages/             # HomePage, ExplorePage, ResourceDetail, Dashboard, etc.
│       ├── services/          # Fetch API client with credentials support
│       ├── tests/             # Vitest frontend tests
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
└── server/
    ├── package.json
    ├── server.js              # Server entry point with auto-seed on startup
    ├── app.js                 # Express app configuration & middleware
    ├── .env.example
    ├── .env
    ├── config/
    │   ├── db.js              # Mongoose connection with embedded fallback
    │   └── cloudinary.js      # Cloudinary configuration & helpers
    ├── controllers/           # Auth, Resource, Request, User, Notification, Admin, Review
    ├── middleware/            # Auth, Upload, Validation, ErrorHandler
    ├── models/                # User, Resource, ExchangeRequest, Notification, Report, Review
    ├── routes/                # REST endpoints
    ├── tests/                 # Supertest API test suites (auth, resources, requests)
    ├── uploads/               # Persistent uploaded images
    └── utils/
        ├── jwt.js             # Token creation & secure cookie handling
        └── seedData.js        # Realistic demo seed generator
```

---

## 🔑 4. Demo Accounts & Credentials

For fast demonstration, presentation, and grading, the database comes pre-seeded with verified test accounts:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Platform Admin** | `admin@campusloop.edu` | `AdminPassword123!` | Moderation panel, report reviews, user management |
| **Student (CSE, 3rd Yr)** | `aarav.sharma@campusloop.edu` | `StudentPassword123!` | Has listings (CLRS book, Casio calc), incoming request |
| **Student (AI/DS, 2nd Yr)**| `priya.patel@campusloop.edu` | `StudentPassword123!` | Has listings (ML notes, Arduino kit), outgoing request |
| **Student (Mech, 4th Yr)** | `rohan.verma@campusloop.edu` | `StudentPassword123!` | Has listings (Math textbook, Mini Drafter) |

> 💡 **Quick 1-Click Login:** On the `/login` page, click the **"Demo Student"** or **"Demo Admin"** button for instant sign-in without manual typing.

---

## 🛠️ 5. Installation & Setup

### Prerequisites
- Node.js (v18.x or v20.x or v22.x)
- npm (v9.x or higher)
- Optional: MongoDB Atlas or local MongoDB daemon (if not present, CampusLoop runs seamlessly using an automatic embedded in-memory MongoDB)

### Step 1: Install Dependencies
From the `campusloop/` root directory:
```bash
# Install root, backend, and frontend dependencies
npm run install:all
```
*(Or navigate into `server` and `client` and run `npm install` in each).*

### Step 2: Configure Environment Variables

**Backend (`server/.env`):**
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/campusloop
JWT_SECRET=super_secret_campusloop_jwt_key_2026_change_in_production
JWT_EXPIRES_IN=7d

# Optional Cloudinary (Local storage fallback is active when omitted)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

**Frontend (`client/.env`):**
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🏃 6. Running the Application

### Option A: Run Both Concurrently (Recommended)
From the root `campusloop/` directory:
```bash
npm run dev
```

### Option B: Run Individually
In terminal 1 (Backend):
```bash
cd server
npm run dev
```
*Backend runs on `http://localhost:5000` (API on `http://localhost:5000/api`).*

In terminal 2 (Frontend):
```bash
cd client
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 🧪 7. Automated Testing

Both backend and frontend suites can be executed independently or together:

### Run Backend API Tests (Supertest + Jest)
```bash
cd server
npm test
```
**Tests cover:**
- Registration, validation, duplicate email prevention, password hashing
- Session restoration via cookies / Bearer headers, login rejection
- Resource creation, public listing, category/condition filtering, regex search
- Ownership enforcement on updates and deletions
- Borrow request submission, self-request rejection, duplicate request rejection
- Owner approval transitions (sets item to Borrowed), reject & return workflows

### Run Frontend Component Tests (Vitest)
```bash
cd client
npm test
```
**Tests cover:**
- Badge variants for type (`Borrow`, `Exchange`, `Donate`), conditions, and statuses
- `ResourceCard` rendering with titles, owner data, and bookmark actions

---

## 📡 8. REST API Reference

### Authentication
- `POST /api/auth/register` — Register student account
- `POST /api/auth/login` — Login with credentials (sets HTTP-only cookie)
- `POST /api/auth/logout` — Clear session cookie
- `GET  /api/auth/me` — Restore authenticated session

### Resources
- `GET    /api/resources` — Filter and search listings (page, limit, search, category, type, condition, sort)
- `GET    /api/resources/:id` — Single listing details and owner info
- `POST   /api/resources` — Create new resource listing (with image upload)
- `PATCH  /api/resources/:id` — Update listing (Owner or Admin only)
- `DELETE /api/resources/:id` — Delete listing (Owner or Admin only)
- `POST   /api/resources/:id/save` — Bookmark / save resource for user

### Exchange Requests
- `POST  /api/requests` — Submit request (`Borrow`, `Exchange`, `Donate`)
- `GET   /api/requests/incoming` — Requests for resources owned by current user
- `GET   /api/requests/outgoing` — Requests made by current user
- `GET   /api/requests/:id` — View request details (Participant or Admin)
- `PATCH /api/requests/:id/status` — Accept, Reject, or Cancel request
- `POST  /api/requests/:id/return` — Mark borrowed item as returned
- `POST  /api/requests/:id/complete` — Mark transaction completed

### User & Dashboard
- `GET   /api/users/:id` — Public profile with active listings & stats
- `PATCH /api/users/me` — Update name, college, department, year, profile picture
- `GET   /api/users/me/saved` — User's saved bookmarks
- `GET   /api/users/me/dashboard-summary` — Metrics counts for student dashboard

### Notifications
- `GET   /api/notifications` — In-app alerts with unread counter
- `PATCH /api/notifications/:id/read` — Mark notification read
- `PATCH /api/notifications/read-all` — Mark all notifications read

### Moderation & Admin
- `POST   /api/reports` — Submit report on inappropriate item/user
- `GET    /api/admin/dashboard` — Platform statistics (Admin only)
- `GET    /api/admin/reports` — View moderation reports (Admin only)
- `PATCH  /api/admin/reports/:id` — Update report resolution (Admin only)
- `GET    /api/admin/users` — List and search student accounts (Admin only)
- `PATCH  /api/admin/users/:id/status` — Suspend or reactivate student (Admin only)
- `DELETE /api/admin/resources/:id` — Moderation removal of listing (Admin only)

### Reviews
- `POST /api/reviews` — Rate peer on completed transaction (1-5 stars + feedback)
- `GET  /api/users/:id/reviews` — Get peer reviews and average rating

---

## 🔒 9. Security & Architecture Controls

1. **Authentication:** Passwords hashed with `bcrypt` (10 rounds). Tokens stored in `httpOnly`, `sameSite: 'lax'` cookies to prevent XSS exfiltration.
2. **Access Control:** Server-side ownership verification (`req.user._id === resource.owner`). Role-based authorization (`admin` check) strictly validated on the backend.
3. **HTTP Protection:** `helmet` sets modern HTTP security headers. `cors` restricts unauthorized cross-origin requests.
4. **Input Sanitation & Validation:** Zod schemas on frontend + Mongoose and custom validation middleware on backend. Sanitized regex prevents NoSQL injection and regex denial-of-service (ReDoS).
5. **Rate Limiting:** Protects `/api/auth/login` and `/api/auth/register` against brute force credential stuffing.

---

## 💡 10. Sample Seed Data

The database includes realistic demonstration resources across all categories:
- **Textbooks:**
  - *Introduction to Algorithms (CLRS) — 4th Edition* (Like New)
  - *Higher Engineering Mathematics by B.S. Grewal (44th Ed)* (Good)
  - *Operating System Concepts (Silberschatz Dinosaur Book)* (Good)
- **Study Notes:**
  - *Machine Learning & Deep Learning Handwritten Notes* (New)
  - *Data Structures & Algorithms Comprehensive Revision Cheat Sheets* (Like New)
  - *Digital Signal Processing (DSP) Formula Book & Solved Papers* (Good)
- **Scientific Calculators:**
  - *Casio FX-991EX ClassWiz Advanced Scientific Calculator* (Like New)
  - *Texas Instruments TI-36X Pro Engineering Calculator* (Good)
- **Engineering Instruments:**
  - *Omega Complete Mini Drafter with Clamp & Steel Rod* (Good)
  - *Professional Engineering Compass & Technical Geometry Drafting Box* (Like New)
- **Lab Equipment & Other:**
  - *Arduino Mega 2560 R3 Microcontroller Starter Kit* (Like New)
  - *Digital Multimeter with Auto-Ranging & Transistor Tester* (Good)
  - *GRE General Test Official Prep Bundle & Vocabulary Flashcards* (Like New)

---

## 📄 License
MIT License. Created for college and university student communities.
