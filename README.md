# 🍿 Culture Box Admin Panel

[![License: MIT](https://img.shields.io/badge/License-MIT-gold.svg)](LICENSE.txt)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Status](https://img.shields.io/badge/Backend-Render.com-green.svg)](https://culture-box-backend.onrender.com)

A high-performance, modern Single Page Application (SPA) administration panel for **Culture Box** streaming platform. Built with vanilla JavaScript, modular ES modules, and a glassmorphism dark-mode UI design system.

---

## ✨ Features

### 🎬 Movie Catalog Management
- **Full Catalog Control:** Search, filter by genre, sort by release date/rating/title, and paginate through movie records.
- **Movie Editor & Creator:** Comprehensive forms with validation, genre chip selectors, rating inputs, and synopsis management.
- **Sanitized Backend Payloads:** Automatic field sanitization guaranteeing complete payload updates to preserve backend data integrity.

### 🖼️ Poster & Backdrop Asset Studio
- **Dedicated Image Cards:** Specialized cards tailored for 2:3 ratio posters and 16:9 ratio backdrops.
- **Dual Upload Options:** Upload image files directly to cloud storage or specify external image URLs.
- **Instant Live Preview:** Real-time preview boxes with file reader integration and single-click clear controls.
- **Automatic URL Sync:** Instant CDN storage URL generation automatically synced with `/api/v1/movies/` payloads.

### 📹 Video & Media Gallery
- **Smart Asset Filtering:** Drag-and-drop file uploader dynamically detects MIME types and filters options to video formats (🎬 Trailer Video, 📼 Video Clip, 🎥 Full Video Asset) or stills.
- **Inline HTML5 Video Players:** Built-in interactive `<video controls>` players directly inside movie details and edit pages.
- **Single-Click Delete:** Instant media asset removal with immediate gallery refreshment.
- **Dedicated Asset Upload Button:** Explicit upload controls with pre-submit validation preventing unuploaded file errors.

### 👥 Cast & Crew Management
- **Seamless Person Creation:** Add actors and crew members directly by name. The admin panel automatically creates person entries via `POST /api/v1/people/` and attaches them to the movie.
- **Role & Department Tracking:** Assign character roles, billing order, job titles, and production departments.

### 🔄 Fault-Tolerant Network System
- **Automatic Retries (Max 3 Retries):** Built-in exponential backoff (1s, 2s, 4s) for handling transient network drops and Render.com free-tier container cold starts.
- **JWT Authentication & Silent Refresh:** Automatic access token attachment with background refresh token rotation on 401 Unauthorized errors.

---

## 🛠️ Technology Stack

- **Frontend:** Vanilla JavaScript (ES6+ Modules), HTML5, Custom CSS Design System
- **Architecture:** Hash-based SPA Router, Component-based UI Architecture
- **State & Storage:** LocalStorage session persistence, reactive state rendering
- **Styling:** CSS Custom Properties (CSS Variables), Glassmorphism, Dark Palette (`Outfit` & `Inter` Google Fonts)
- **API Integration:** RESTful JSON endpoints & Multipart FormData HTTP client

---

## 📁 Directory Structure

```text
culture_box_admin_panel/
├── index.html              # Main HTML entry point & font links
├── css/
│   ├── main.css            # Core design system tokens & utility classes
│   └── components.css      # Badges, cards, forms, tables, & toast styles
├── js/
│   ├── main.js             # Application initialization & routing setup
│   ├── components/
│   │   ├── modal.js        # Reusable modal dialogs
│   │   ├── table.js        # Dynamic paginated data tables
│   │   └── toast.js        # Toast notification system
│   ├── models/
│   │   └── models.js       # Data enums (AssetType, AgeRating)
│   ├── pages/
│   │   ├── login.js        # Authentication page
│   │   ├── movies.js       # Catalog listing page
│   │   ├── movie-details.js# Movie details view & media gallery
│   │   ├── movie-form.js   # Movie editor & poster/backdrop studio
│   │   ├── genres.js       # Genre management
│   │   └── people.js       # People directory page
│   ├── router/
│   │   └── router.js       # Hash-based SPA router
│   └── services/
│       ├── api.js          # REST client with retries & JWT refresh
│       └── storage.js      # Session storage helper
└── .gitignore              # Ignored files (openapi.json, node_modules)
```

---

## 🚀 Getting Started

### Prerequisites
- Any local web server (e.g. IntelliJ Live Preview, VS Code Live Server, `npx serve`, or `python3 -m http.server`).

### Running Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/bhaveshupadhyay/culture_box_admin_panel.git
   cd culture_box_admin_panel
   ```

2. **Start a local web server:**
   ```bash
   npx serve .
   # OR
   python3 -m http.server 8000
   ```

3. **Open in Browser:**
   Navigate to `http://localhost:3000` (or `http://localhost:8000`) and log in with your admin credentials.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE.txt).
