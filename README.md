# CampusConnect

> **One concern. One connected university. One resolution journey.**

CampusConnect is a frontend prototype for a centralized university student-support platform. It provides a single entry point where students describe their issues in everyday language, receive structured concern categorization and departmental routing, and track their resolution journey transparently—even when a case is transferred internally between university offices.

> **Prototype Disclaimer:** CampusConnect is a frontend-only prototype built with React, TypeScript, and Vite. It does not connect to a live backend database, authentication server, or external AI service. All routing rules, sample cases, role switching, and updates are simulated in the browser using deterministic TypeScript logic and `localStorage` persistence.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Our Understanding of the Problem](#3-our-understanding-of-the-problem)
4. [Proposed Solution](#4-proposed-solution)
5. [Key Features](#5-key-features)
6. [How the Conversational Support System Works](#6-how-the-conversational-support-system-works)
7. [Student Dashboard](#7-student-dashboard)
8. [Department Dashboard](#8-department-dashboard)
9. [Internal Case Transfer Workflow](#9-internal-case-transfer-workflow)
10. [Management Analytics](#10-management-analytics)
11. [Technology Stack](#11-technology-stack)
12. [Project Folder Structure](#12-project-folder-structure)
13. [Installation Instructions](#13-installation-instructions)
14. [How to Run the Application](#14-how-to-run-the-application)
15. [Testing Instructions](#15-testing-instructions)
16. [Future Scope](#16-future-scope)
17. [Team Information](#17-team-information)

---

## 1. Project Overview

CampusConnect unifies student grievance intake, departmental case handling, cross-office handoffs, and administrative visibility inside a single web application. Built for demonstration through a simulated **Demo Role Switcher** (**Student**, **Department**, and **Management** views), the platform illustrates how one shared case record stays consistent across all university stakeholders from intake to resolution.

---

## 2. Problem Statement

Universities operate multiple specialized administrative offices—such as Finance, Scholarships, Academics, Hostel Administration, IT Support, and Student Affairs. When students encounter an issue that spans departments or uses unfamiliar institutional terminology, they often do not know which office is responsible. As a result, students are redirected from counter to counter, forced to re-explain their concern repeatedly, and left without clear visibility into ownership or progress.

---

## 3. Our Understanding of the Problem

**The problem is not the absence of university support departments. The problem is the lack of a connected journey between a student's concern and the team responsible for resolving it.**

For example, when an approved scholarship amount has not been credited to a student's bank account, the concern touches both scholarship verification and financial disbursement. Asking the student to guess between the Scholarship Office, Student Affairs, and the Finance Department shifts institutional complexity onto the student and breaks accountability whenever a request is closed or redirected.

---

## 4. Proposed Solution

CampusConnect acts as one connected university support desk:

- **Single Entry Point:** Students describe what happened in plain language without memorizing office codes or internal org charts.
- **Deterministic Routing:** A rule- and keyword-scoring engine categorizes the concern, asks targeted follow-up questions, confirms a structured summary, and assigns a unique Case ID (e.g., `CC-1042`, `CC-1043`).
- **Continuity Across Transfers:** If a case reaches an office that cannot complete the resolution, staff transfer the **same case** internally to the right department while preserving the Case ID, original description, and full timeline.
- **Shared State:** Student views, six department queues, and management analytics all read from and write to one shared browser-persisted store.

---

## 5. Key Features

| Area | Implemented Capabilities |
| :--- | :--- |
| **Landing Page** | Brand introduction, live Case `CC-1042` journey preview, overview of 6 connected university offices, and direct portal entry points. |
| **Conversational Support** | Deterministic intent detection, follow-up collection, ambiguity clarification, unknown-input fallback, and case summary confirmation. |
| **Student Portal** | Personalized greeting, live request counters, 7 quick-support categories, notifications, **My Requests** search/filter/sort, and 5-stage case timeline. |
| **Department Desk** | Switchable queues across 6 university offices, owner assignment, status updates, internal staff notes, student info requests, and internal transfers. |
| **Internal Case Transfer** | Dedicated transfer modal preserving Case ID, student metadata, and original concern while moving active ownership between departments. |
| **Management Analytics** | Live KPIs and Recharts visualizations computed directly from active case state (`Total`, `Resolved`, `Pending`, `Avg Resolution Time`, `Internal Transfers`). |
| **Demo Controls** | Instant role switching (**Student**, **Department**, **Management**), demo student switching (`Riya Sharma` / `Aarav Patel`), and **Reset** to restore seed data. |

---

## 6. How the Conversational Support System Works

The conversational intake engine is implemented as a standalone, UI-decoupled TypeScript module in `src/chatbot/`:

- `detectIntent()` (`src/chatbot/engine.ts`): Normalizes user input and scores it against weighted keyword and phrase rules (`src/chatbot/rules.ts`) covering scholarships, fee deductions, duplicate payments/refunds, receipts, exam forms, marks/grades, attendance discrepancies, hostel maintenance/allocation/mess, IT portal/Wi-Fi, and student ID/affairs.
- `classifyConcern()` & `calculateDepartment()`: Maps the highest-scoring intent to one of 7 categories and 6 target departments with a confidence level (`high`, `medium`, `low`) and priority (`Low`, `Medium`, `High`).
- **Clarification & Fallback Handling:**
  - Empty messages are rejected cleanly with inline validation.
  - Ambiguous inputs (e.g., *"There is an issue with my account"*) trigger a targeted clarifying prompt with quick-reply options.
  - Unrecognized queries prompt once for context and then gracefully route to `Student Affairs` on the second pass so no concern is dropped.
- **Confirmation Flow:** After optional follow-up details, the assistant renders a **Case Summary Preview** and creates a unique sequential Case ID (`CC-1043`, `CC-1044`, ...) only upon student confirmation.

---

## 7. Student Dashboard

Accessible under **Student** in the top Demo Role Switcher (`src/pages/StudentDashboardPage.tsx`, `src/pages/StudentRequestsPage.tsx`, `src/pages/StudentCaseDetailPage.tsx`):

- **Summary Statistics:** Dynamically calculates `Total Requests`, `In Progress`, `Awaiting Response`, and `Resolved` counts for the active student.
- **Quick Support Categories:** Selecting any of the 7 categories opens the conversational assistant pre-contextualized for that topic.
- **My Requests Tracking:** Search by Case ID or subject, filter by status or department, and sort by latest activity or submission date.
- **Individual Case Details:** Displays the immutable original student description, 5-stage progress stepper (`Submitted` → `Assigned` → `Under Review` → `More Info Needed` → `Resolved`), full audit/transfer timeline, an inline reply form when a department requests additional information, and a resolution banner when completed.

---

## 8. Department Dashboard

Accessible under **Department** (`src/pages/DepartmentDashboardPage.tsx`, `src/pages/DepartmentCaseDetailPage.tsx`), supporting 6 switchable university desks:

- `Student Affairs`
- `Scholarship Office`
- `Finance Department`
- `Academic Office`
- `Hostel Administration`
- `IT Support`

Staff can filter/sort incoming cases, assign ownership among department team members, add internal staff notes (hidden from student timelines), request additional details from the student (`More Information Needed`), mark cases `Resolved`, or initiate an internal transfer.

---

## 9. Internal Case Transfer Workflow

Central to CampusConnect is keeping one unified case across departmental boundaries (`src/components/TransferModal.tsx`, `transferCase()` in `src/services/caseStore.tsx`):

1. A case (for example, `CC-1042` regarding Riya's uncredited scholarship) arrives in **Student Affairs**.
2. Staff open the case and click **Transfer Case**, selecting **Finance Department**, a transfer reason, and an optional handoff note.
3. Upon confirmation, CampusConnect:
   - Updates `currentDepartment` to `Finance Department` and assigns the receiving desk lead as owner.
   - Preserves the exact same Case ID (`CC-1042`), original student description, and prior timeline events.
   - Appends a highlighted internal transfer event and student notification.
   - Removes the case from Student Affairs' active incoming queue and places it into Finance Department's active queue immediately.

---

## 10. Management Analytics

Accessible under **Management** (`src/pages/ManagementDashboardPage.tsx`), all metrics and charts derive dynamically from the shared `cases` state:

- **KPI Cards:** Total Cases, Resolved Cases (with resolution rate percentage), Pending Cases, Average Resolution Time (in hours for resolved cases), and Internal Transfer Count.
- **Charts (Recharts):** Department-wise Case Distribution (stacked active vs. resolved), Status Distribution, and Cases by Category.
- **Activity Stream:** Real-time audit feed across submissions, transfers, and resolutions with click-through to the corresponding case.

---

## 11. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | React 18 + TypeScript 5 |
| **Build Tool** | Vite 6 |
| **Styling** | Tailwind CSS 3 |
| **Icons** | Lucide React |
| **Charts** | Recharts 2 |
| **State Persistence** | React Context + Browser `localStorage` |
| **Testing** | Vitest + `jsdom` |

---

## 12. Project Folder Structure

```text
CampusConnect/
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── App.test.tsx
    ├── index.css
    ├── main.tsx
    ├── chatbot/
    │   ├── engine.ts
    │   ├── engine.test.ts
    │   ├── rules.ts
    │   └── types.ts
    ├── components/
    │   ├── Badges.tsx
    │   ├── CaseTimeline.tsx
    │   ├── Logo.tsx
    │   ├── ToastContainer.tsx
    │   └── TransferModal.tsx
    ├── data/
    │   └── sampleData.ts
    ├── hooks/
    │   └── useAppRoute.ts
    ├── layouts/
    │   └── PortalLayout.tsx
    ├── pages/
    │   ├── DepartmentCaseDetailPage.tsx
    │   ├── DepartmentDashboardPage.tsx
    │   ├── LandingPage.tsx
    │   ├── ManagementDashboardPage.tsx
    │   ├── StudentCaseDetailPage.tsx
    │   ├── StudentDashboardPage.tsx
    │   ├── StudentRequestsPage.tsx
    │   └── StudentSupportChatPage.tsx
    ├── services/
    │   ├── caseStore.tsx
    │   └── caseStore.test.tsx
    ├── types/
    │   └── campus.ts
    └── utils/
        └── formatters.ts
```

---

## 13. Installation Instructions

### Prerequisites

- **Node.js** `v18+` (developed and verified with `v22.19.0`)
- **npm** `v9+` (developed and verified with `v10.9.3`)

### Clone and Install

```bash
git clone https://github.com/TanyaGupta1010/servicenow_co-innovation-_team111.git
cd servicenow_co-innovation-_team111
npm install
```

---

## 14. How to Run the Application

Start the local development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal (by default `http://localhost:5173`).

To run type-checking and build for production:

```bash
npx tsc -b
npm run build
npm run preview
```

---

## 15. Testing Instructions

Run the complete automated test suite (chatbot engine unit tests, shared store & `localStorage` integration tests, and full end-to-end UI workflow tests in `jsdom`):

```bash
npm test
```

Run individual test suites separately:

```bash
npx vitest run src/chatbot/engine.test.ts
npx vitest run src/services/caseStore.test.tsx
npx vitest run src/App.test.tsx
```

---

## 16. Future Scope

- Integration with university Single Sign-On (SSO / LDAP) and institutional ERP APIs.
- Persistent backend database with role-based access control (RBAC) and SLA escalation alerts.
- Automated email, SMS, and push notifications for status changes and information requests.
- File attachment uploads (fee receipts, medical certificates, approval letters) inside case threads.
- Multilingual student intake support and semantic NLP classification.

---

## 17. Team Information

- **Team:** Team 111
- **Project:** CampusConnect — ServiceNow Co-Innovation Prototype
- **Repository:** [servicenow_co-innovation-_team111](https://github.com/TanyaGupta1010/servicenow_co-innovation-_team111)
