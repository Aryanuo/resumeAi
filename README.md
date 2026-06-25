# 🚀 RoleFit – AI Resume Reviewer   ** LIVE **

> **An AI-powered resume analysis platform that evaluates how well your resume matches a specific job role using Google's Gemini AI.**

Traditional ATS checkers often rely on keyword matching, resulting in inconsistent scores across different platforms. **RoleFit** takes a different approach by using AI to understand the context of a resume like a recruiter, providing personalized feedback, role-specific suggestions, and an optimized version of the resume.

---
## 🌐 [Live Demo](https://resumeai1.web.app/)

## 📸 Screenshots

### Landing Page

![Landing Page](./screenshots/landing-page.png)

### Analysis Dashboard

![Analysis Dashboard](./screenshots/dashboard.png)


---

# ✨ Features

* 📄 Upload resumes in **PDF, DOCX, or TXT** format
* 🎯 Analyze resumes against a **target role** and **job description**
* 🤖 AI-powered contextual resume evaluation
* 📊 Generate an overall **Resume Match Score**
* 📈 Estimate **Hiring Probability**
* 📋 Section-wise scoring:

  * Skills Match
  * Experience
  * Projects
  * Education
  * Resume Quality
* ✅ Identify matched skills
* ❌ Highlight missing skills
* 🔍 Show matched and missing ATS keywords
* 💬 Recruiter-style strengths and weaknesses
* 🚀 Prioritized action plan for improvement
* ✍️ AI-assisted optimized resume generation
* ⚖️ Side-by-side comparison between original and optimized resume
* 📄 Print the complete analysis report
* ⚡ Cache analysis locally for faster repeated access
* 📱 Fully responsive and modern UI

---

# ❓ Why RoleFit?

Most resume analyzers depend on rigid keyword matching, causing the same resume to receive vastly different scores on different platforms.

RoleFit replaces rule-based evaluation with **AI-powered contextual understanding**.

Instead of asking:

> **"Does this resume contain the required keywords?"**

RoleFit asks:

> **"Would this resume convince a recruiter for this specific role?"**

The result is more meaningful, actionable, and personalized feedback that helps applicants improve their chances of landing interviews.

---

# 🧠 How It Works

1. Upload your resume.
2. Enter your target job role.
3. Paste the job description.
4. AI extracts the required skills and expectations.
5. The resume is compared against the role requirements.
6. A structured report is generated including:

   * Resume Match Score
   * Hiring Probability
   * Skill Gap Analysis
   * ATS Keyword Coverage
   * Strengths & Weaknesses
   * Action Plan
7. AI generates an optimized version of the resume.
8. Compare, edit, and download the final resume.

---

# 📊 AI Evaluation Criteria

RoleFit evaluates resumes across multiple dimensions:

* Resume Quality
* Skills Match
* Project Relevance
* Work Experience
* Education
* ATS Keyword Coverage
* Readability
* Recruiter Appeal

Each category receives an individual score along with detailed improvement suggestions.

---

# 🎯 Consistent AI Scoring

Large Language Models can produce slightly different responses for identical prompts.

To ensure reliable and repeatable evaluations, RoleFit combines AI-generated insights with **deterministic scoring logic**. This produces consistent scores for the same resume and job description while still leveraging AI for contextual reasoning and personalized recommendations.

---

# 🛠️ Tech Stack

## Frontend

* React
* Vite
* React Router
* Tailwind CSS

## Backend & Services

* Firebase Hosting
* Firebase Storage
* Firestore

## AI

* Google Gemini 2.5 Flash
* Google Gemini 2.5 Flash-lite

## Resume Processing

* PDF.js
* Mammoth.js
* LocalStorage

---

# 📂 Project Structure

```text
src/
│
├── assets/             # Images and static assets
├── components/         # Reusable UI components
├── firebase/           # Firebase configuration
├── pages/              # Application pages
├── services/           # AI analysis, parsing, caching, rewriting
├── utils/              # Helper functions
├── App.jsx
└── main.jsx
```

---

# 🚀 Getting Started

## Clone the Repository

```bash
git clone https://github.com/Aryanuo/resumeAi
```

```bash
cd rolefit
```

---

## Install Dependencies

```bash
npm install
```

---

## Configure Environment Variables

Create a `.env` file in the project root.

```env
VITE_GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

---

## Run the Development Server

```bash
npm run dev
```

---

# 🚀 Deployment

Build the application:

```bash
npm run build
```

Deploy to Firebase Hosting:

```bash
firebase deploy
```

---

# 📌 Future Roadmap

* 📂 Resume Templates
* 💼 LinkedIn Profile Analysis
* 📑 Resume Version History
* 📄 Upload Job Description as PDF/DOCX
* 👤 User Authentication

---

# 🏗️ Architecture

```text
                User
                  │
                  ▼
          React + Vite Frontend
                  │
                  ▼
          Resume Parsing Service
                  │
                  ▼
          Google Gemini AI
                  │
                  ▼
     Resume Evaluation & Scoring
                  │
                  ▼
      Interactive Analysis Dashboard
                  │
                  ▼
      Optimized Resume Generation
```

---

# 🤝 Contributing

Contributions are welcome!

If you have ideas for improvements, feel free to fork the repository, create a feature branch, and submit a pull request.

---

# 👨‍💻 Author

**Aryan Verma**

If you found this project useful, consider giving it a ⭐ on GitHub.

Feedback and contributions are always welcome!
