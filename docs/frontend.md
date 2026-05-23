# Frontend Documentation

> Technical documentation for the React + TypeScript frontend application.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Development](#setup--development)
- [Pages](#pages)
- [Components](#components)
- [API Service Layer](#api-service-layer)
- [Theme System](#theme-system)
- [Routing](#routing)
- [Build & Deployment](#build--deployment)

---

## Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.x | UI framework |
| TypeScript | 6.x | Type safety |
| Vite | 8.x | Build tool and dev server |
| Tailwind CSS | 4.x | Utility-first styling |
| Recharts | 3.x | Data visualization charts |
| Lucide React | 1.x | Icon library |
| Axios | 1.x | HTTP client |
| React Router DOM | 7.x | Client-side routing |

---

## Project Structure

```
frontend/
├── public/                    # Static assets
├── src/
│   ├── main.tsx              # App entry point (ThemeProvider wrapper)
│   ├── App.tsx               # Router configuration
│   ├── index.css             # Tailwind imports + CSS custom properties
│   ├── assets/               # Static assets (images, fonts)
│   ├── components/           # Reusable UI components
│   │   ├── GaugeChart.tsx    # SVG semi-circle gauge
│   │   ├── HealthBadge.tsx   # Color-coded health status badge
│   │   ├── Layout.tsx        # Page layout with sidebar
│   │   ├── Sidebar.tsx       # Navigation sidebar with theme toggle
│   │   └── StatCard.tsx      # Metric display card
│   ├── context/
│   │   └── ThemeContext.tsx   # Dark/light theme provider
│   ├── pages/
│   │   ├── Splash.tsx        # Landing/welcome page
│   │   ├── Dashboard.tsx     # Overview dashboard
│   │   ├── Predict.tsx       # Sensor input form + prediction results
│   │   ├── History.tsx       # Prediction history table
│   │   ├── Performance.tsx   # Model evaluation metrics & charts
│   │   ├── Models.tsx        # Model version management
│   │   └── About.tsx         # Project information
│   └── services/
│       └── api.ts            # Typed Axios API client
├── .env                      # Environment variables
├── index.html                # HTML entry point
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── eslint.config.js
```

---

## Setup & Development

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
cd frontend
npm install
```

### Environment Variables

Create a `.env` file in `frontend/`:

```env
VITE_API_URL=http://localhost:8000
```

### Development Server

```bash
npm run dev
```

The frontend runs on `http://localhost:5173` by default and proxies API calls to the backend at the configured `VITE_API_URL`.

### Build

```bash
npm run build
```

Output is generated in `frontend/dist/`.

### Lint

```bash
npm run lint
```

---

## Pages

### Splash (`/`)

The landing page with project branding, feature highlights, and a call-to-action button to enter the dashboard. Includes animated gradients and feature cards.

### Dashboard (`/dashboard`)

Real-time overview of the system:
- **Stat cards**: Total predictions, anomalies detected, average RUL, health check count
- **Health distribution**: Horizontal bar chart showing Healthy/Warning/Critical proportions
- **Recent predictions**: Table of the 5 most recent prediction records

### Predict (`/predict`)

Interactive prediction interface:
- **Sensor input form**: 16 fields for sensor readings and operational settings
- **Timestep selector**: Choose 5–30 timesteps (readings are replicated for demo)
- **Results display**: Three cards showing:
  - RUL gauge chart (semi-circle SVG)
  - Health badge with confidence percentage
  - Anomaly detection circle indicator
- All three prediction endpoints are called simultaneously via `Promise.all`

### History (`/history`)

Paginated table of all past predictions:
- Search/filter across all fields
- Health status badges and anomaly indicators
- Pagination controls
- Sorted by most recent first

### Performance (`/performance`)

Model evaluation dashboard:
- **Version selector**: Switch between model versions to view metrics
- **Stat cards**: LSTM MAE, LSTM RMSE, RF Accuracy, RF F1 Score
- **Training loss chart**: Recharts line chart with training and validation loss curves
- **Classification report**: Table with precision, recall, F1, and support per class
- **Isolation Forest stats**: Anomaly ratio, counts, and distribution bar
- **Model plots**: Embedded images from the backend (confusion matrix, feature importance, etc.)

### Models (`/models`)

Model version management:
- **Summary cards**: Total versions, active version, best accuracy, best MAE
- **Version cards**: Metadata, metrics, and "Set Active" button for each version
- **Comparison charts**:
  - Bar chart: Accuracy and F1 score comparison
  - Bar chart: LSTM MAE and RMSE comparison
  - Radar chart: Overall multi-metric comparison
- **Detailed comparison table**: Side-by-side metrics with improvement percentages

### About (`/about`)

Project documentation page:
- Project overview and motivation
- Methodology cards (LSTM, Random Forest, Isolation Forest)
- Dataset information and statistics
- Technology stack grid

---

## Components

### `StatCard`

Reusable metric display card with icon, title, value, and subtitle.

**Props**:
| Prop | Type | Description |
|------|------|-------------|
| `title` | string | Card header text |
| `value` | string \| number | Main metric value |
| `icon` | ReactNode | Lucide icon element |
| `subtitle` | string | Secondary description |
| `color` | string | Tailwind text color class |

### `GaugeChart`

SVG semi-circle gauge chart for RUL visualization.

**Props**:
| Prop | Type | Description |
|------|------|-------------|
| `value` | number | Current value to display |
| `max` | number | Maximum scale value |
| `label` | string | Description label |
| `unit` | string | Unit text (e.g., "cycles") |

### `HealthBadge`

Color-coded badge for health status display.

**Props**:
| Prop | Type | Description |
|------|------|-------------|
| `status` | string | Health status ("Healthy", "Warning", "Critical") |
| `size` | "sm" \| "lg" | Badge size variant |

**Colors**: Healthy = green, Warning = amber, Critical = red

### `Layout`

Page layout wrapper with sidebar navigation. Uses `<Outlet>` from React Router for nested route rendering.

### `Sidebar`

Navigation sidebar with:
- App logo and title
- Navigation links with Lucide icons
- Active route highlighting
- Dark/light theme toggle button (Sun/Moon icons)
- Footer with project name

---

## API Service Layer

The API service (`src/services/api.ts`) provides typed functions for all backend endpoints:

### Prediction Functions

```typescript
predictRUL(data, modelVersion?)      → Promise<RULResponse>
predictHealth(data, modelVersion?)   → Promise<HealthResponse>
detectAnomaly(data, modelVersion?)   → Promise<AnomalyResponse>
```

### History

```typescript
getHistory(limit?)                   → Promise<HistoryItem[]>
```

### Model Management

```typescript
getModelVersions()                   → Promise<ModelRegistry>
getActiveModel()                     → Promise<ModelVersionInfo>
setActiveModel(version)              → Promise<{ message, active_version }>
getModelComparison()                 → Promise<ModelCompareItem[]>
```

### Metrics & Training

```typescript
getMetrics(version?)                 → Promise<Metrics>
getTrainingHistory(version?)         → Promise<TrainingHistory>
getPlotUrl(name, version?)           → string
```

All functions return Axios promises with typed response data. The base URL is configured via the `VITE_API_URL` environment variable.

---

## Theme System

The app supports dark and light themes via React Context.

### Implementation (`context/ThemeContext.tsx`)

- `ThemeProvider` wraps the entire app in `main.tsx`
- Theme state (`'dark'` | `'light'`) is stored in `localStorage`
- The `data-theme` attribute is set on `document.documentElement`
- CSS custom properties change based on the `data-theme` value

### CSS Custom Properties (`index.css`)

```css
:root {
  --bg-primary: #ffffff;
  --text-primary: #0f172a;
  --tooltip-bg: #ffffff;
  --chart-grid: #e2e8f0;
  /* ... */
}

[data-theme="dark"] {
  --bg-primary: #0f172a;
  --text-primary: #f8fafc;
  --tooltip-bg: #1e293b;
  --chart-grid: #334155;
  /* ... */
}
```

### Usage

```typescript
import { useTheme } from '../context/ThemeContext';

function MyComponent() {
  const { theme, toggleTheme } = useTheme();
  // theme is 'dark' or 'light'
}
```

Components use Tailwind's `dark:` variant for styling, configured via the `@custom-variant dark` directive targeting `[data-theme="dark"]`.

---

## Routing

Defined in `App.tsx` using React Router v7:

| Path | Page | Layout |
|------|------|--------|
| `/` | Splash | No (standalone) |
| `/dashboard` | Dashboard | Sidebar + Layout |
| `/predict` | Predict | Sidebar + Layout |
| `/history` | History | Sidebar + Layout |
| `/performance` | Performance | Sidebar + Layout |
| `/models` | Models | Sidebar + Layout |
| `/about` | About | Sidebar + Layout |

The Splash page renders outside the Layout wrapper. All other pages render inside the Layout with the navigation sidebar.

---

## Build & Deployment

### Production Build

```bash
npm run build
```

Generates optimized static files in `frontend/dist/`:
- Minified JavaScript bundles
- CSS with Tailwind purging
- Optimized assets

### Preview Production Build

```bash
npm run preview
```

### Serving with Backend

The built static files can be served by any static file server or integrated with the FastAPI backend using `StaticFiles` middleware.

### Environment Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8000` | Backend API base URL |

For production, set `VITE_API_URL` to the production API endpoint before building.
