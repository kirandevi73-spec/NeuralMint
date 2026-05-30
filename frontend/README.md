# NeuralMint Frontend

React/Vite interface for the NeuralMint decentralized AI marketplace.

For the full animated project README, architecture, workflow, and setup guide, see [../README.md](../README.md).

## Interface

| Route | Purpose |
| --- | --- |
| `/` | Animated Cyber Glass landing page |
| `/marketplace` | AI model discovery, pricing, filters, and purchase flow |
| `/model/:id` | Model details, blockchain metadata, and live AI inference |
| `/upload` | Developer model upload and deployment workflow |
| `/portfolio` | Wallet profile, listings, deployments, and transactions |
| `/admin` | Marketplace monitoring and moderation console |
| `/docs` | Project documentation |
| `/support` | Wallet, payment, model, and security support |

## Visual System

- Cyber Glass Neural Marketplace theme.
- Full-screen Spline/WebGL-style background layer.
- Glassmorphism cards with cyan/violet borders.
- Fast x-ray hover, compact spacing, animated buttons, and responsive layouts.
- MetaMask-first wallet connection experience.

## Run

```bash
npm install
npm run dev -- --host 127.0.0.1
```

The app runs at:

```text
http://127.0.0.1:3000
```

## Build

```bash
npm run build
npm run preview
```

## Stack

React 19, Vite 6, Tailwind CSS 4, React Router 7, Ethers.js, GSAP, Motion, and Spline Viewer.
