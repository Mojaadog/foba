# Philippines Typhoon Analysis - Climate Action Dashboard

An interactive web application for analyzing and visualizing typhoon trends in the Philippines from 2014-2024, focusing on climate change impacts and supporting SDG 13: Climate Action.

## Overview

This application provides comprehensive analysis of typhoon data including:
- Interactive data visualization dashboards
- Trend analysis tools (monthly/yearly patterns)
- Climate change correlation analysis
- Educational content about typhoons and climate action

## Dataset

The application uses the **Philippines Monthly Typhoon Trend 2014-2024** dataset from Kaggle (by Denver Magtibay), which includes:
- Monthly typhoon counts in the Philippine Area of Responsibility (PAR)
- Climate variables (ONI, SST anomalies)
- Environmental factors (wind shear, humidity, pressure)
- MJO phase data

Dataset location: `public/data/philippines_typhoon_monthly_2014_2024.csv`

## Google Colab Integration (Recommended)

This project includes a **Streamlit web application** for direct Colab integration:

- **Colab Notebook**: `Philippines_Typhoon_Analysis.ipynb` - Complete Python analysis
- **Streamlit App**: `streamlit_app.py` - Web app that works directly with Colab
- **Direct Integration**: Paste JSON from Colab directly into the web app (no file copying!)

**Quick Start:**
1. Install: `pip install streamlit pandas plotly numpy`
2. Run: `streamlit run streamlit_app.py`
3. In Colab: Run notebook, copy JSON output
4. In Streamlit: Paste JSON in sidebar → Results appear instantly!

**Benefits:**
- ✅ No file copying needed
- ✅ Same language (Python)
- ✅ Statistical tests (t-test, Mann-Whitney U)
- ✅ ML predictions
- ✅ Easy deployment to Streamlit Cloud

See `FINAL_SETUP_GUIDE.md` for complete instructions.

## Technology Stack

- **Frontend Framework**: React 18
- **Build Tool**: Vite
- **Data Visualization**: Recharts
- **Styling**: Tailwind CSS
- **Routing**: React Router
- **Data Processing**: PapaParse (CSV parsing)

## Quick Start (For Experienced Users)

If you're familiar with npm and React projects, you can get started quickly:

```bash
# Navigate to project directory
cd C:\Users\Moja\Documents\philippines-typhoon-analysis

# Install dependencies
npm install

# Start development server
npm run dev
```

Then open `http://localhost:3000` in your browser.

---

## Getting Started (Detailed Instructions)

### Prerequisites

Before you begin, make sure you have the following installed on your computer:

- **Node.js** (version 16 or higher) - Download from [nodejs.org](https://nodejs.org/)
- **npm** (comes with Node.js) - This is used to install project dependencies
- A code editor (like VS Code) - Optional but recommended

**To check if you have Node.js and npm installed**, open your terminal/command prompt and run:
```bash
node --version
npm --version
```

If these commands return version numbers, you're ready to proceed. If not, install Node.js from the website above.

### Installation Steps

1. **Navigate to the project directory**

   Open your terminal/command prompt and change to the project folder:
   
   ```bash
   cd C:\Users\Moja\Documents\philippines-typhoon-analysis
   ```
   
   Or if you're already in the Documents folder:
   ```bash
   cd philippines-typhoon-analysis
   ```

2. **Install project dependencies**

   This step downloads and installs all the required packages (React, Recharts, Tailwind CSS, etc.) listed in `package.json`. This may take a few minutes.
   
   ```bash
   npm install
   ```
   
   **What this does**: 
   - Reads the `package.json` file
   - Downloads all dependencies (React, Recharts, Vite, etc.)
   - Creates a `node_modules` folder with all packages
   
   **Expected output**: You should see a progress bar and eventually a message like "added XXX packages" when it's complete.
   
   **If you encounter errors**: 
   - Make sure you're in the correct directory (should contain `package.json`)
   - Try deleting `node_modules` folder and `package-lock.json` (if they exist) and run `npm install` again
   - Check your internet connection

3. **Start the development server**

   Once installation is complete, start the development server:
   
   ```bash
   npm run dev
   ```
   
   **What this does**: 
   - Starts the Vite development server
   - Compiles your React application
   - Makes it available at a local URL

4. **Open the application**

   The terminal will display a message like:
   ```
   VITE v5.x.x  ready in xxx ms
   
   ➜  Local:   http://localhost:3000/
   ➜  Network: use --host to expose
   ```
   
   Open your web browser and navigate to: **http://localhost:3000**
   
   The application should load and display the typhoon analysis dashboard.

5. **Stop the server**

   To stop the development server, press `Ctrl + C` in the terminal where it's running.

### Troubleshooting

**Problem: "npm: command not found" or "npm is not recognized"**
- **Solution**: Node.js is not installed or not in your system PATH. Install Node.js from [nodejs.org](https://nodejs.org/) and restart your terminal.

**Problem: "Cannot find module" errors after installation**
- **Solution**: Make sure you're in the correct directory (should contain `package.json`). Delete `node_modules` folder and `package-lock.json`, then run `npm install` again.

**Problem: Port 3000 is already in use**
- **Solution**: Either stop the other application using port 3000, or modify `vite.config.js` to use a different port.

**Problem: The app doesn't load data or shows errors**
- **Solution**: Make sure the CSV file is in `public/data/philippines_typhoon_monthly_2014_2024.csv`. Check the browser console (F12) for error messages.

**Problem: Installation takes a very long time or fails**
- **Solution**: Check your internet connection. npm needs to download packages from the internet. Try using `npm install --verbose` to see what's happening.

### Sharing Locally on Your Network

Yes! You can share this application with others on your local network (same WiFi/router). Here are two methods:

#### Method 1: Development Server (Easy, for Quick Sharing)

1. **Start the server with network access:**

   Instead of `npm run dev`, use:
   ```bash
   npm run dev -- --host
   ```
   
   Or if you have a custom script, modify `vite.config.js` (see Method 2 below).

2. **Find your computer's IP address:**

   **On Windows:**
   ```bash
   ipconfig
   ```
   Look for "IPv4 Address" (usually something like `192.168.1.xxx` or `10.0.0.xxx`)

   **On Mac/Linux:**
   ```bash
   ifconfig
   ```
   Look for "inet" under your WiFi/Ethernet connection

3. **Share the URL:**

   The terminal will show something like:
   ```
   ➜  Local:   http://localhost:3000/
   ➜  Network: http://192.168.1.xxx:3000/
   ```
   
   **Give others the Network URL** (e.g., `http://192.168.1.xxx:3000`)
   
   They can open this URL in their browser on any device connected to the same WiFi network.

4. **Important Notes:**
   - Your computer must stay on and the server running
   - All devices must be on the same WiFi/network
   - Windows Firewall may ask for permission - allow it
   - Anyone on your network can access it while the server is running

#### Method 2: Update Vite Config (Permanent Solution)

1. **Modify `vite.config.js`** to automatically enable network access:

   ```javascript
   import { defineConfig } from 'vite'
   import react from '@vitejs/plugin-react'

   export default defineConfig({
     plugins: [react()],
     server: {
       port: 3000,
       host: true,  // Add this line to enable network access
       open: true
     }
   })
   ```

2. **Then just run normally:**
   ```bash
   npm run dev
   ```
   
   The Network URL will automatically be available.

#### Method 3: Build and Serve (Best for Stable Sharing)

For a more stable experience, build the production version and serve it:

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Install a simple HTTP server globally (one-time):**
   ```bash
   npm install -g http-server
   ```

3. **Serve the production build:**
   ```bash
   cd dist
   http-server -p 3000 --host
   ```

4. **Share the Network URL** that appears in the terminal.

**Note:** With this method, others get a faster, optimized version, and you don't need to keep the dev server running.

---

### Deploying Online (Shareable Link for Anyone, Anywhere)

Want to share this with others who can access it from anywhere, not just your local network? Here are several free hosting options:

#### Option 1: Deploy to Netlify (Recommended - Easiest)

**Netlify offers free hosting with automatic deployments:**

1. **Build your project:**
   ```bash
   npm run build
   ```

2. **Sign up for free at [netlify.com](https://www.netlify.com/)**

3. **Deploy:**
   - **Method A (Drag & Drop)**: Go to Netlify Dashboard → Sites → Drag the `dist` folder
   - **Method B (Netlify CLI)**: 
     ```bash
     npm install -g netlify-cli
     netlify deploy --dir=dist --prod
     ```
   - **Method C (GitHub)**: Connect your GitHub repo and Netlify will auto-deploy

4. **Get your shareable link**: Netlify will give you a URL like `your-app-name.netlify.app` that anyone can access!

#### Option 2: Deploy to Vercel (Great for React Apps)

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Deploy:**
   ```bash
   vercel
   ```
   Follow the prompts. It will automatically detect Vite/React.

3. **Get your shareable link**: Vercel will provide a URL like `your-app-name.vercel.app`

#### Option 3: GitHub Pages (Free with GitHub Account)

1. **Install gh-pages package:**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Add deploy script to `package.json`:**
   ```json
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d dist"
   }
   ```

3. **Update `vite.config.js` to add base path:**
   ```javascript
   export default defineConfig({
     base: '/philippines-typhoon-analysis/', // Your repo name
     plugins: [react()],
     // ... rest of config
   })
   ```

4. **Deploy:**
   ```bash
   npm run deploy
   ```

5. **Enable GitHub Pages**: Go to your repo → Settings → Pages → Select `gh-pages` branch

6. **Share the link**: `https://yourusername.github.io/philippines-typhoon-analysis/`

#### Option 4: Share Build Files (Downloadable Package)

If you want to share the files directly (not hosted online):

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **The `dist` folder contains all necessary files** - you can:
   - Zip the `dist` folder and share it
   - Others can unzip and open `index.html` in a browser (may have limitations)
   - Or they can serve it locally with a simple HTTP server

3. **For others to use the zip file:**
   - Unzip the folder
   - Install a simple server: `npm install -g http-server`
   - Navigate to the folder: `cd dist`
   - Run: `http-server -p 3000`
   - Open: `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

## Project Structure

```
philippines-typhoon-analysis/
├── public/
│   └── data/
│       └── philippines_typhoon_monthly_2014_2024.csv
├── src/
│   ├── components/
│   │   ├── charts/
│   │   │   ├── FrequencyTrendChart.jsx
│   │   │   ├── MonthlyPatternChart.jsx
│   │   │   └── YearlySummaryChart.jsx
│   │   ├── Layout.jsx
│   │   ├── LoadingSpinner.jsx
│   │   └── StatsCards.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── TrendAnalysis.jsx
│   │   ├── ClimateCorrelation.jsx
│   │   └── Educational.jsx
│   ├── utils/
│   │   └── dataLoader.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## Features

### 1. Dashboard
- Overview statistics (total typhoons, monthly averages, peak months)
- Interactive charts showing yearly trends
- Monthly pattern visualization
- Year-by-year summary

### 2. Trend Analysis
- Statistical trend calculations
- Year-over-year comparisons
- Monthly breakdown by selected year
- Seasonal pattern identification
- Period comparison (early vs recent)

### 3. Climate Correlation
- Relationship analysis between climate variables and typhoon frequency
- Correlation coefficients (ONI, SST, wind shear, humidity)
- Comparative visualizations
- Statistical significance notes

### 4. Educational Content
- SDG 13: Climate Action information
- Typhoon classification system
- Climate change connection
- Dataset information
- Research team details

## Research Team

**Group**: Ethos (Group 11)  
**SDG Focus**: 13 – Climate Action

- **Group Representative**: Allianne Cris Amodia (401I)
- **Members**: 
  - Gabriel Gregorio (401I)
  - Andrew Galano (402I)

## Data Sources

- **Primary Dataset**: [Philippines Monthly Typhoon Trend 2014-2024](https://www.kaggle.com/datasets/denvermagtibay/philippines-monthly-typhoon-trend-2014-2024)
- **Author**: Denver Magtibay
- **Sources**: PAGASA and international databases

## License

This project is created for educational and research purposes in support of SDG 13: Climate Action.

## Notes

- The application loads data client-side from the CSV file in the `public/data` folder
- All visualizations are interactive and responsive
- Statistical analysis provides insights but should be supplemented with rigorous testing for research purposes

