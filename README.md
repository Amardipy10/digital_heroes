# Golf Charity Platform — Digital Heroes Assessment

![GolfCharity Banner](public/icons.svg)

> **Live Demo:** [https://digitalheroes-one.vercel.app](https://digitalheroes-one.vercel.app)
> **Role:** Full Stack Developer Assessment (Digital Heroes)

## 📌 Project Overview
The Golf Charity Platform is a modern, subscription-driven web application designed to integrate golf performance tracking, charitable fundraising, and gamification through a monthly draw mechanism. It was developed to meet the strict PRD requirements of the Digital Heroes Full Stack Developer assessment.

The UI is deeply focused on high-quality aesthetics, steering clear of traditional "generic" templates to deliver an engaging, vibrant, and premium user experience (Dark Mode with Glassmorphism).

---

## 🚀 Key Features

### 👤 User Experience
- **Authentication:** Secure JWT-based Login/Signup handled by Supabase Auth.
- **Subscriptions:** Stripe-integrated test environment for handling £9.99/mo or £99/yr plans.
- **Score Tracking:** Users log their Stableford scores (1-45 points). Only the latest 5 scores are kept within a "rolling window" for draw entry.
- **Draw Participation:** Once a user has 5 scores, they are automatically entered into the monthly draw.
- **Charity Integration:** Users can browse featured charities, allocate 10-100% of their subscription fees to them, and make direct donations.
- **Winner Claims:** Winners can upload photographic proof via the platform to claim their prize pools.

### 🛡 Admin Capabilities (Role-based Access)
- **Analytics Dashboard:** Live metrics on revenue, active subscribers, and prize pool sizes.
- **Draw Execution:** Execute either "Random" or weighted "Algorithmic" draws.
- **Simulation Mode:** Dry-run draws without persisting data.
- **Verification Portal:** Review and approve/reject winner proofs.
- **Content Management:** Create and manage featured charities in the database.

---

## 🛠 Tech Stack

Our stack was carefully selected to adhere to PRD requirements while ensuring top-tier scalability and developer experience:

| Layer | Technology | Rationale |
|---|---|---|
| **Frontend** | React (Vite) | Lightning-fast build times, component architecture |
| **Styling** | Vanilla CSS | Custom design system (`index.css`) for total aesthetic control without framework bloat |
| **Backend** | Serverless Node.js | Scalable, zero-config Vercel Serverless Functions |
| **Database** | PostgreSQL (Supabase) | Strict relational integrity, RLS security policies |
| **Storage**| Supabase Storage | Secure buckets for winner proof uploads |
| **Payments** | Stripe | Industry-standard PCI compliance |
| **Deployment**| Vercel | Automatic CI/CD pipeline |

---

## 🏗 Architecture & Design Decisions

1. **Vercel Hobby Plan Bypass (API Consolidations)**
   Because Vercel's free Hobby tier restricts projects to a maximum of 12 Serverless Functions, the original 21 REST endpoint architectures were refactored. The API now uses a monolithic "Domain Controller" pattern (e.g., all auth routes are handled by `/api/auth.js`) mapped securely using `vercel.json` rewrite paths.
2. **Algorithmic Draw Engine**
   Unlike a standard PRNG (Pseudo-Random Number Generator), the algorithmic draw dynamically weights the probability of numbers drawn against the global frequency of scores submitted, creating a much more engaging "House vs Player" dynamic.
3. **Database Security (RLS)**
   Supabase Row Level Security (RLS) is heavily utilized. Users can only query their own scores and draw entries. Admin routes and records are strongly protected at the database tier.

---

## 💻 Local Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Amardipy10/digital_heroes.git
   cd digital_heroes
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file at the root using the provided `.env.example` as a template:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_test_key
   VITE_APP_URL=http://localhost:5173
   ```

4. **Initialize Database:**
   Copy the contents of `/supabase/schema.sql` and run it locally or against your Supabase SQL Editor. This will generate the 12 required tables, RLS policies, trigger functions, and mock charity data.

5. **Run the local dev server:**
   ```bash
   npm run dev
   ```

---

## ⚙️ Submission Details
- **Candidate:** Amardip Yadav
- **Deployment:** [https://digitalheroes-one.vercel.app](https://digitalheroes-one.vercel.app)
- **Repository:** [GitHub](https://github.com/Amardipy10/digital_heroes)

*Built with ❤️ in 48 hours for the Digital Heroes Assessment.*
