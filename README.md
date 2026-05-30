<p align="center">
  <img src="./docs/readme-hero.svg" alt="NeuralMint animated cyber glass hero" width="100%" />
</p>

<p align="center">
  <a href="#quick-start"><img alt="Quick Start" src="https://img.shields.io/badge/quick_start-ready-00f5ff?style=for-the-badge&labelColor=050814"></a>
  <a href="#technology-stack"><img alt="Stack" src="https://img.shields.io/badge/stack-react_solidity_ai-7c3cff?style=for-the-badge&labelColor=050814"></a>
  <a href="#security-model"><img alt="Security" src="https://img.shields.io/badge/security-wallet_contract_ipfs-00f5ff?style=for-the-badge&labelColor=050814"></a>
  <a href="#project-status"><img alt="Status" src="https://img.shields.io/badge/status-demo_ready-c49cff?style=for-the-badge&labelColor=050814"></a>
</p>

# NeuralMint

**NeuralMint** is a decentralized AI marketplace where developers can upload and monetize AI models, while users purchase secure AI services through wallet-based blockchain payments.

The project combines a cyber glass React dashboard, Ethereum smart contracts, IPFS-style decentralized storage, a Node/Express API, MongoDB records, and a Python AI inference engine.

## Animated Workflow

<p align="center">
  <img src="./docs/readme-flow.svg" alt="Animated NeuralMint workflow" width="100%" />
</p>

```text
AI Developer -> IPFS Storage -> Smart Contract Registry -> MetaMask Payment -> AI Engine -> Prediction Result
```

## Core Idea

Traditional AI platforms depend on centralized marketplaces, opaque billing, and platform-controlled model access. NeuralMint replaces that pattern with:

- Transparent blockchain registration for AI model ownership.
- Smart contract purchases and automated payment logic.
- IPFS/Pinata model pinning with AWS S3 backup storage support.
- Wallet authentication through MetaMask signatures.
- Backend APIs for users, listings, transactions, reviews, and admin oversight.
- Python AI services for fraud detection, malware/security analysis, chatbot responses, image recognition, and threat intelligence.

## Feature Highlights

| Area | What It Does |
| --- | --- |
| Cyber Glass Frontend | Responsive React interface with Spline background, glass cards, x-ray hover, animated buttons, Docs, Support, Admin, Upload, Portfolio, and Marketplace pages. |
| Wallet Authentication | MetaMask account request, wallet permission reset, nonce signing, JWT session fallback, and wallet state handling. |
| AI Marketplace | Search, categories, pricing, ratings, verified badges, model details, purchase flow, and live inference test UI. |
| Model Deployment | Upload form for AI model metadata and files, Pinata/IPFS and S3 upload, database registration, and smart contract registration hooks. |
| Smart Contracts | Solidity/Hardhat contract surface for ETH and ERC-20 purchases using `registerModel`, `buyModel`, `buyModelWithToken`, withdrawals, and reviews. |
| AI Engine | FastAPI service layer with fast demo inference, optional TensorFlow/PyTorch/OpenCV detection, and security-focused examples. |
| Admin Panel | Transaction review, active listings, wallet monitoring, and remove-model moderation actions. |
| Docs and Support | Project-specific documentation and support console for wallet, upload, payment, and trust workflows. |

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Ethers.js |
| Motion and Visuals | GSAP ScrollTrigger, Motion, Spline Viewer, Unicorn Studio, animated SVG README assets |
| Backend | Node.js, Express.js, MongoDB, Mongoose, JWT, Helmet, rate limiting |
| Blockchain | Solidity, Hardhat, Ethereum, OpenZeppelin, Ethers.js |
| AI Engine | Python, FastAPI, Scikit-learn, optional TensorFlow/PyTorch/OpenCV runtime |
| Storage | IPFS, Pinata, AWS S3 |
| Deployment | Docker, Docker Compose, EC2 deployment script, Kubernetes manifests |

## System Architecture

```mermaid
flowchart LR
  A["React Frontend"] --> B["MetaMask Wallet"]
  A --> C["Node/Express API"]
  B --> D["Ethereum Smart Contract"]
  C --> E["MongoDB"]
  C --> F["Pinata / IPFS"]
  C --> G["Python AI Engine"]
  D --> H["On-chain ownership and payments"]
  G --> I["AI prediction result"]
  I --> A
```

## Repository Structure

```text
BlockChain Project/
  frontend/          React dashboard, marketplace UI, wallet UI, animations
  backend/           Express API, MongoDB models, auth, admin, Pinata/S3 hooks
  blockchain/        Solidity contracts, Hardhat tests, deployment scripts
  ai-engine/         Python FastAPI AI inference services
  k8s/               Kubernetes manifests for frontend, backend, AI engine, MongoDB
  stitch_screens/    Original UI reference screens
  docs/              Animated README SVG assets
  docker-compose.yml Multi-service local orchestration
  .env.example       Environment variable template
```

## Quick Start

### Option 1: Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

Default local services:

| Service | URL |
| --- | --- |
| Frontend | `http://localhost:3000` |
| Backend API | `http://localhost:5000` |
| AI Engine | `http://localhost:8000` |
| MongoDB | `mongodb://localhost:27017/ai-marketplace` |

### Option 2: Run Services Manually

Frontend:

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1
```

Backend:

```bash
cd backend
npm install
npm run dev
```

Blockchain:

```bash
cd blockchain
npm install
npm run compile
npm test
```

AI Engine:

```bash
cd ai-engine
python -m venv .venv
.venv/Scripts/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Environment Variables

Start from:

```bash
cp .env.example .env
```

Important values:

| Variable | Purpose |
| --- | --- |
| `JWT_SECRET` | API session signing secret |
| `ENCRYPTION_KEY` | Data protection key |
| `MONGODB_URI` | MongoDB connection |
| `PINATA_API_KEY` / `PINATA_SECRET_KEY` | IPFS pinning credentials |
| `CONTRACT_ADDRESS` | Deployed AI marketplace contract |
| `SEPOLIA_RPC_URL` | Ethereum Sepolia RPC endpoint |
| `PRIVATE_KEY` | Contract deployment wallet key |
| `BACKEND_PORT`, `AI_ENGINE_PORT`, `FRONTEND_PORT` | Local service ports |

Never commit real private keys, wallet secrets, Pinata secrets, or AWS credentials.

## Frontend Pages

| Route | Purpose |
| --- | --- |
| `/` | Animated landing page with Cyber Glass Neural Marketplace theme |
| `/marketplace` | AI model discovery, filtering, pricing, and buying |
| `/model/:id` | Model details, contract metadata, purchase, and AI inference test |
| `/upload` | AI model upload and deployment workflow |
| `/portfolio` | User dashboard, deployed models, and transaction history |
| `/admin` | Admin oversight for models, wallets, and ledger activity |
| `/docs` | System documentation page |
| `/support` | Support console for wallet, model, payment, and security issues |

## Smart Contract Surface

```solidity
registerModel()
buyModel()
buyModelWithToken()
withdrawFunds()
withdrawTokenFunds()
reviewModel()
```

Contract responsibilities:

- Register model ownership and IPFS metadata.
- Verify payments and purchase access.
- Mint an ERC-721 access license NFT to the buyer after a successful purchase.
- Track reviews and reputation.
- Support creator withdrawals.
- Keep ownership and purchase records immutable.

## Production Readiness Checks

The app now blocks production-critical flows instead of silently simulating them:

- Upload requires a real model file, Pinata/IPFS output, a deployed `AIMarketplace` contract, wallet auth, and backend registration.
- Purchase requires `VITE_CONTRACT_ADDRESS` and a real on-chain model id.
- ERC-20 purchase requires `VITE_ERC20_TOKEN_ADDRESS`.
- Backend model records require `ipfsHash` and `onChainId`.
- The AI engine uses deterministic model-backed inference with scikit-learn when installed.

Run the readiness verifier before calling the deployment production-ready:

```bash
node scripts/verify-production.mjs
```

For Vercel deployment, the root `vercel.json` defines three services on one domain:

- `/` serves the Vite frontend.
- `/backend` serves the Express API.
- `/ai` serves the FastAPI AI engine.

Use these production frontend variables when deploying with Vercel Services:

```env
VITE_BACKEND_URL=/backend
VITE_AI_ENGINE_URL=/ai
```

Deploying the contract writes the deployed address into `.env`, `frontend/.env.local`, and `deployments/aimarketplace-<chainId>.json`:

```bash
cd blockchain
npm run deploy:sepolia
```

## Security Model

| Area | Controls |
| --- | --- |
| Wallet | MetaMask permission request, account selection, signature authentication |
| API | JWT sessions, Helmet, rate limiting, input validation, AES-encrypted listing metadata |
| Smart Contracts | OpenZeppelin patterns, access control, reentrancy-safe design targets |
| Storage | IPFS content addressing, Pinata pinning, S3 backup storage |
| AI Models | Malware/security review workflow, admin moderation, metadata audit trail |
| Cloud | Dockerized services, environment-based secrets, EC2 and Kubernetes deployment paths |

## Design System

The UI theme is **Cyber Glass Neural Marketplace**:

- Dark navy/black base.
- Electric cyan for active states, wallet, verification, and primary buttons.
- Violet/purple for depth, brand gradients, and glass glow.
- Soft white/lavender text.
- Thin cyan/violet card borders.
- Full-screen Spline 3D background.
- Fast x-ray hover, compact spacing, small 3D tilt, and lightweight animation.

## Available Scripts

Frontend:

```bash
npm run dev
npm run build
npm run preview
```

Backend:

```bash
npm run dev
npm run start
npm run seed
```

Blockchain:

```bash
npm run compile
npm test
npm run deploy:local
npm run deploy:sepolia
```

## Project Status

| Module | Status |
| --- | --- |
| React Marketplace UI | Built |
| Wallet Connection UI | Built |
| Docs and Support pages | Built |
| Smart contract project | ETH and ERC-20 paths built |
| Backend API project | Auth, admin stats, reviews, storage, models built |
| AI engine project | FastAPI with optional full AI runtime support |
| IPFS/Pinata upload | Built, with S3 backup support |
| Production deployment | Docker, EC2, and Kubernetes paths prepared |

Some flows include local/demo fallbacks so the interface remains usable even when the backend, contract, or AI engine is offline.

## Roadmap

- DAO governance for model approval and marketplace upgrades.
- NFT-based model ownership certificates.
- Multi-chain marketplace support.
- Federated learning for privacy-preserving model updates.
- Zero-knowledge proof verification for model access and billing.
- Deployed Ethereum testnet contract and production credential hardening.
- Richer AI model sandbox and inference billing.

## License

Academic/demo project. Add a formal license before public production release.
