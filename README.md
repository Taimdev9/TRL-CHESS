<!-- ═══════════════════════════════════════════════════════════════════ -->
<!--                        T R L C H E S S                              -->
<!--          A Complete Arabic-First Chess Experience                  -->
<!-- ═══════════════════════════════════════════════════════════════════ -->

<div align="center">

<img src="https://img.shields.io/badge/♟️-TRLCHESS-4c8bf5?style=for-the-badge&labelColor=0c1218" alt="TRLCHESS" height="40">

# ♟️ TRLCHESS

### A complete, polished, and fully-featured chess experience — right in your browser.
### تجربة شطرنج متكاملة وأنيقة — مباشرة في متصفحك.

<br>

[![Live Demo](https://img.shields.io/badge/▶️_Play_Now-taimdev9.github.io/TRL--CHESS-4c8bf5?style=for-the-badge)](https://taimdev9.github.io/TRL-CHESS/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/taimdev9/TRL-CHESS)
[![Firebase](https://img.shields.io/badge/Firebase-Powered-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)

<br>

![Status](https://img.shields.io/badge/Status-Active-success?style=flat-square)
![Version](https://img.shields.io/badge/Version-13.0.0-8b5cf6?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-ES2020+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML-5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS-3-1572B6?style=flat-square&logo=css3&logoColor=white)
![No Build](https://img.shields.io/badge/No_Build-Zero_Dependencies-26c2a3?style=flat-square)
![Mobile](https://img.shields.io/badge/Mobile-Responsive-4c8bf5?style=flat-square)

<br>

**🌍 [English](#-english) · 🌐 [العربية](#-العربية)**

</div>

---

# 📖 Table of Contents

| 🌍 English | 🌐 العربية |
|-----------|-----------|
| [About](#-about) | [نظرة عامة](#-نظرة-عامة) |
| [Features](#-features) | [المميزات](#-المميزات-1) |
| [Screenshots](#-screenshots) | [لقطات الشاشة](#-لقطات-الشاشة-1) |
| [Tech Stack](#-tech-stack) | [التقنيات](#-التقنيات-1) |
| [Quick Start](#-quick-start) | [البدء السريع](#-البدء-السريع-1) |
| [Game Modes](#-game-modes) | [أوضاع اللعب](#-أوضاع-اللعب-1) |
| [Firebase Setup](#-firebase-setup) | [إعداد Firebase](#-إعداد-firebase-1) |
| [Project Structure](#-project-structure) | [هيكل المشروع](#-هيكل-المشروع-1) |
| [Deployment](#-deployment) | [النشر](#-النشر-1) |
| [Configuration](#-configuration) | [الإعدادات](#-الإعدادات-1) |
| [Engine](#-how-the-engine-works) | [كيف يعمل المحرك](#-كيف-يعمل-المحرك-1) |
| [Contributing](#-contributing) | [المساهمة](#-المساهمة-1) |
| [Roadmap](#-roadmap) | [خارطة الطريق](#-خارطة-الطريق-1) |
| [License](#-license) | [الترخيص](#-الترخيص-1) |
| [Credits](#-acknowledgments) | [الشكر](#-الشكر-والتقدير-1) |

---

# 🌍 English

## 🎯 About

**TRLCHESS** is a modern, fully-featured chess application that runs entirely in your browser. No installation, no account, no paywall. Built with vanilla JavaScript and powered by Firebase, it offers a complete chess experience with a professional-grade engine, beautiful UI, and a global leaderboard.

Whether you're a casual player looking for a quick game against the computer, a beginner solving tactical puzzles, or a competitive player tracking your rating, **TRLCHESS** has something for everyone.

The project is **Arabic-first** — with full RTL support, Arabic UI, and bilingual documentation — but welcomes players from all over the world.

### 🔗 Quick Links

- **🎮 Play online:** https://taimdev9.github.io/TRL-CHESS/
- **📂 Source code:** https://github.com/taimdev9/TRL-CHESS
- **🐛 Report a bug:** https://github.com/taimdev9/TRL-CHESS/issues
- **💡 Suggest a feature:** https://github.com/taimdev9/TRL-CHESS/issues/new

### 💡 Why TRLCHESS?

- 🚀 **Zero setup** — Open the link and play immediately
- 🎨 **Beautiful design** — Inspired by Lichess and Chess.com, refined for Arabic
- ⚡ **Blazing fast** — Web Worker-powered engine never freezes the UI
- 🌐 **Global leaderboard** — Compete with players worldwide via Firebase
- 📱 **Mobile-first** — Touch-optimized, responsive, PWA-ready
- 🔒 **Privacy-respecting** — Anonymous auth, no tracking, no ads
- 🆓 **Free forever** — MIT licensed, self-hostable, no strings attached

---

## ✨ Features

### 🎮 Gameplay

| Feature | Description |
|---------|-------------|
| **Play vs Computer** | 3 difficulty levels (Easy ~800, Medium ~1400, Hard ~2000 Elo) |
| **Pass & Play** | Two players on the same device with custom names |
| **AI vs AI Watch Mode** | Watch two engines battle it out |
| **Puzzle Mode** | Curated tactical puzzles (mate-in-1, multi-move) |
| **Live Evaluation Bar** | Real-time engine evaluation showing who is winning |
| **Legal Move Indicators** | Green dots for moves, red rings for captures |
| **Drag & Drop** | Intuitive piece movement on desktop and mobile |
| **Undo & History Navigation** | Step through every move ever played |
| **Move Classification** | Brilliant (!!), Best (★), Excellent, Good, Book, Inaccuracy, Mistake, Blunder (??) |
| **Opening Book** | ~20 popular openings (Italian, Sicilian, French, etc.) |
| **Clock System** | Bullet (1+0), Blitz (3+2), Rapid (10+0), Unlimited |
| **Sound Effects** | Move, capture, castle, check, promote, game-end |
| **4 Board Themes** | Classic, Green, Blue, Wood |

### ⚙️ Engine

| Feature | Description |
|---------|-------------|
| **Web Worker Architecture** | Non-blocking UI even at depth 6 |
| **Negamax + Alpha-Beta** | Classic efficient search algorithm |
| **Quiescence Search** | Avoids horizon effect from captures |
| **Move Ordering** | MVV-LVA + promotions + captures |
| **Piece-Square Tables** | Position-aware evaluation |
| **Bishop Pair Bonus** | Rewards having both bishops |
| **Async Timeout Fallback** | Falls back to main-thread engine if worker fails |

### 🌐 Social & Data

| Feature | Description |
|---------|-------------|
| **Global Leaderboard** | Firebase-powered, real-time, worldwide |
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
| **Full FIDE Rules** | Castling, en passant, promotion |
| **Strict Validation** | Legal-move enforcement |
| **Offline Mode** | Full gameplay without internet |

---

## 📸 Screenshots

> Screenshots coming soon. Play the [live demo](https://taimdev9.github.io/TRL-CHESS/) to see it in action.

<div align="center">

| Board | Analysis | Leaderboard |
|:-----:|:--------:|:-----------:|
| _Coming soon_ | _Coming soon_ | _Coming soon_ |

</div>

---

## 🛠 Tech Stack

TRLCHESS is deliberately built with **no build step** — it's a pure static site.

| Layer | Technology | Why |
|-------|-----------|-----|
| **Markup** | HTML5 | Semantic, accessible |
| **Styling** | Vanilla CSS | Total control, no bloat |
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

Just open: **https://taimdev9.github.io/TRL-CHESS/**

That's it. No installation needed.

### Option 2: Run Locally

```bash
# Clone the repository
git clone https://github.com/taimdev9/TRL-CHESS.git
cd TRL-CHESS

# Serve with any static server
python -m http.server 8000
# or
npx serve
# or
php -S localhost:8000
