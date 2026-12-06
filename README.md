<!-- ═══════════════════════════════════════════════════════════════════════ -->
<!--                              TRLCHESS                                    -->
<!--              A Complete Arabic-First Chess Experience                   -->
<!-- ═══════════════════════════════════════════════════════════════════════ -->

<div align="center">

# ♟️ TRLCHESS

**A complete, polished, and fully-featured chess experience — right in your browser.**

**تجربة شطرنج متكاملة وأنيقة — مباشرة في متصفحك.**

[![Live Demo](https://img.shields.io/badge/▶️_Live_Demo-Play_Now-success?style=for-the-badge)](https://YOUR-USERNAME.github.io/TRLCHESS/)
[![GitHub Pages](https://img.shields.io/badge/Hosted_on-GitHub_Pages-black?style=for-the-badge&logo=github)](https://pages.github.com/)
[![Firebase](https://img.shields.io/badge/Powered_by-Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](./LICENSE)
[![Version](https://img.shields.io/badge/Version-13.0.0-purple?style=for-the-badge)](./CHANGELOG.md)
[![Made With](https://img.shields.io/badge/Made_with-Vanilla_JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

[English](#-english) · [العربية](#-العربية) · [Features](#-features) · [Quick Start](#-quick-start) · [Game Modes](#-game-modes) · [Roadmap](#-roadmap)

---

</div>

## 📖 Table of Contents

- [🌍 English](#-english)
  - [About](#about)
  - [Features](#-features)
  - [Screenshots](#-screenshots)
  - [Tech Stack](#-tech-stack)
  - [Quick Start](#-quick-start)
  - [Game Modes](#-game-modes)
  - [Firebase Setup](#-firebase-setup)
  - [Project Structure](#-project-structure)
  - [Deployment](#-deployment)
  - [Configuration](#-configuration)
  - [How the Engine Works](#-how-the-engine-works)
  - [Contributing](#-contributing)
  - [Roadmap](#-roadmap)
  - [License](#-license)
  - [Acknowledgments](#-acknowledgments)
- [🌐 العربية](#-العربية)
  - [نظرة عامة](#نظرة-عامة)
  - [المميزات](#-المميزات)
  - [لقطات الشاشة](#-لقطات-الشاشة)
  - [التقنيات المستخدمة](#-التقنيات-المستخدمة)
  - [البدء السريع](#-البدء-السريع)
  - [أوضاع اللعب](#-أوضاع-اللعب)
  - [إعداد Firebase](#-إعداد-firebase)
  - [هيكل المشروع](#-هيكل-المشروع)
  - [النشر](#-النشر)
  - [الإعدادات](#-الإعدادات)
  - [كيف يعمل المحرك](#-كيف-يعمل-المحرك)
  - [المساهمة](#-المساهمة)
  - [خارطة الطريق](#-خارطة-الطريق)
  - [الترخيص](#-الترخيص)
  - [الشكر والتقدير](#-الشكر-والتقدير)

---

# 🌍 English

## About

**TRLCHESS** is a modern, fully-featured chess application that runs entirely in your browser — no installation, no account required, no paywall. Built with vanilla JavaScript and powered by Firebase, it offers a complete chess experience with a professional-grade engine, beautiful UI, and a global leaderboard.

Whether you're a casual player looking for a quick game against the computer, a beginner solving tactical puzzles, or a competitive player tracking your rating, **TRLCHESS** has something for everyone.

The project is **Arabic-first** — with full RTL support, Arabic UI, and bilingual documentation — but welcomes players from all over the world.

### Why TRLCHESS?

- 🚀 **Zero setup** — Open the link and play immediately
- 🎨 **Beautiful design** — Inspired by Lichess and Chess.com, refined for Arabic
- ⚡ **Blazing fast** — Web Worker-powered engine never freezes the UI
- 🌐 **Global leaderboard** — Compete with players worldwide via Firebase
- 📱 **Mobile-first** — Touch-optimized, responsive, and PWA-ready
- 🔒 **Privacy-respecting** — Anonymous auth, no tracking, no ads
- 🆓 **Free forever** — MIT licensed, self-hostable, no strings attached

---

## ✨ Features

### 🎮 Gameplay

| Feature | Description |
|---------|-------------|
| **Play vs Computer** | 3 difficulty levels (Easy ~800 Elo, Medium ~1400 Elo, Hard ~2000 Elo) |
| **Pass & Play** | Two players on the same device with custom names |
| **AI vs AI Watch Mode** | Sit back and watch two engines battle it out |
| **Puzzle Mode** | Curated mate-in-one and multi-move tactical puzzles |
| **Live Evaluation Bar** | Real-time engine evaluation showing who is winning |
| **Legal Move Indicators** | Green dots for moves, red rings for captures |
| **Drag & Drop** | Intuitive piece movement on desktop and mobile |
| **Undo & Redo** | Step back through your moves (full history navigation) |

### ⚙️ Engine

| Feature | Description |
|---------|-------------|
| **Web Worker Architecture** | Non-blocking UI even on depth 6 search |
| **Negamax with Alpha-Beta** | Classic efficient search algorithm |
| **Quiescence Search** | Avoids horizon effect from captures |
| **Move Ordering** | MVV-LVA + promotions + captures |
| **Piece-Square Tables** | Position-aware evaluation |
| **Opening Book** | ~20 popular openings (Italian, Sicilian, French, etc.) |
| **Async Timeout Fallback** | Falls back to main-thread engine if worker fails |

### 🎨 User Experience

| Feature | Description |
|---------|-------------|
| **Arabic-first Design** | Full RTL layout, Arabic numerals, bilingual UI |
| **4 Board Themes** | Classic, Green, Blue, Wood |
| **Sound Effects** | Move, capture, castle, check, promote, game-end |
| **Move Classification** | Brilliant (!!), Best (★), Excellent, Good, Book, Inaccuracy, Mistake, Blunder (??) |
| **Clock System** | Bullet (1+0), Blitz (3+2), Rapid (10+0), Unlimited |
| **Move History** | Click any move to view past positions |
| **Keyboard Shortcuts** | Arrow keys, Home/End, u/f/n/h |
| **Toast Notifications** | Non-intrusive feedback for all actions |

### 🌐 Social & Data

| Feature | Description |
|---------|-------------|
| **Global Leaderboard** | Firebase-powered, real-time, worldwide rankings |
| **Elo Rating System** | K-factor adjusted, peak tracking |
| **Local Leaderboard** | Works offline, syncs to cloud when online |
| **Anonymous Auth** | No email, no password, no sign-up |
| **Game History** | All games saved with full PGN |
| **FEN Import/Export** | Load any position from a FEN string |
| **PGN Export** | Copy game as standard PGN |
| **Shareable URLs** | Share a position or game with a link |

### 🛡️ Quality

| Feature | Description |
|---------|-------------|
| **Draw Detection** | Threefold repetition, 50-move rule, insufficient material |
| **Timeout Detection** | Instant game-end on flag fall |
| **Insufficient Material** | K vs K, K+B vs K, K+N vs K, K+B vs K+B same color |
| **Move Validation** | Strict legal-move enforcement |
| **Castling & En Passant** | Full FIDE rule compliance |
| **Pawn Promotion** | Choose between Queen, Rook, Bishop, Knight |
| **Offline Mode** | Full gameplay without internet (local leaderboard) |

---

## 📸 Screenshots

> Screenshots coming soon. Play the [live demo](https://YOUR-USERNAME.github.io/TRLCHESS/) to see it in action.

<div align="center">

| Board | Analysis | Leaderboard |
|-------|----------|-------------|
| ![Board](#) | ![Analysis](#) | ![Leaderboard](#) |

</div>

---

## 🛠 Tech Stack

TRLCHESS is deliberately built with **no build step** — it's a pure static site.

| Layer | Technology | Why |
|-------|-----------|-----|
| **Markup** | HTML5 | Semantic, accessible |
| **Styling** | Vanilla CSS (no framework) | Total control, no bloat |
| **Logic** | Vanilla JavaScript (ES2020+) | No transpilation, fast load |
| **Engine** | Custom Web Worker | Non-blocking, self-contained |
| **Auth** | Firebase Anonymous Auth | Zero friction |
| **Database** | Cloud Firestore | Real-time, scales automatically |
| **Hosting** | GitHub Pages | Free, fast, reliable |
| **Pieces** | Cburnett-style SVG | Classic look, sharp at any size |

### Why no framework?

- ✅ Loads instantly (no 100KB+ of framework code)
- ✅ Works on GitHub Pages without a build step
- ✅ Easy for beginners to read and modify
- ✅ Zero dependency hell
- ✅ Full control over every pixel

---

## 🚀 Quick Start

### Option 1: Play Online (Fastest)

Just open: **https://YOUR-USERNAME.github.io/TRLCHESS/**

That's it. No installation needed.

### Option 2: Run Locally

```bash
# Clone the repository
git clone https://github.com/YOUR-USERNAME/TRLCHESS.git
cd TRLCHESS

# Serve with any static server
python -m http.server 8000
# or
npx serve
# or
php -S localhost:8000
