# AquaGrow – Interactive 3D IoT Smart Irrigation & Crop Monitoring System

> **Academic Prototype** for **Patent Law for Engineers and Scientists**  
> Department of Computer Engineering • Zeal College of Engineering and Research • Academic Year 2026–27

AquaGrow is a frontend-only **digital IoT simulation** built with **React, Vite, Three.js (`@react-three/fiber`, `@react-three/drei`), Tailwind CSS, Recharts, and Lucide React**. It models a realistic miniature smart irrigation farm in interactive 3D without requiring physical IoT hardware.

---

## Features

- **Interactive 3D Miniature IoT Farm**: Rotate, zoom, pan, switch camera presets (Isometric, Top, Front, Side), toggle component labels, toggle water flow particles, and click any 3D component (ESP32, Relay, Pump, Water Tank, Soil Moisture Sensor, DHT22, Drip Pipes, Crop Rows) to inspect its engineering role and live status.
- **Complete IoT Control Logic**:
  - Dual-threshold **hysteresis** (default: Start `< 35%`, Stop `>= 45%`) to prevent relay chattering.
  - **Tank-empty safety protection** (`0%` locks the pump OFF in both Automatic and Manual modes).
  - **Automatic & Manual** operating modes, environmental sliders, and 6 quick test scenarios.
- **Live Monitoring Dashboard**: Real-time telemetry cards and a streaming Recharts line chart.
- **Academic & Patent Documentation**: Functional block diagram, 9-step working principle, live testing matrix, advantages/applications, patent disclosure abstract, and editable team configuration (`src/data/projectConfig.js`).

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Run unit tests for irrigation control logic
npm run test:logic

# 3. Start local development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

---

## Production Build

```bash
npm run build
npm run preview
```

---

## GitHub & Vercel Deployment

### Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: AquaGrow 3D IoT Smart Irrigation Simulation"
git branch -M main
git remote add origin https://github.com/<your-username>/aquagrow-3d-iot.git
git push -u origin main
```

### Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New → Project** and import your `aquagrow-3d-iot` repository.
3. Vercel automatically detects **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy** to get your public Vercel URL.

---

## Disclaimer

*This website demonstrates a simulated IoT prototype. Sensor readings and pump operations are generated digitally and are not connected to physical hardware. This project is an academic prototype and not a granted or filed patent.*
