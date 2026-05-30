// API and Contract configuration
const DEFAULT_BACKEND_URL = import.meta.env.DEV ? 'http://localhost:5000' : '/backend';
const DEFAULT_AI_ENGINE_URL = import.meta.env.DEV ? 'http://localhost:8000' : '/ai';
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_URL || DEFAULT_BACKEND_URL;
const AI_ENGINE_URL = import.meta.env.VITE_AI_ENGINE_URL || DEFAULT_AI_ENGINE_URL;

// Contract ABI (key functions from AIMarketplace.sol)
export const CONTRACT_ABI = [
  "function registerModel(string name, string ipfsHash, uint256 priceWei) external returns (uint256)",
  "function buyModel(uint256 modelId) external payable",
  "function buyModelWithToken(uint256 modelId, address token, uint256 amount) external",
  "function withdrawFunds() external",
  "function withdrawTokenFunds(address token) external",
  "function reviewModel(uint256 modelId, uint8 rating, string comment) external",
  "function getModel(uint256 modelId) external view returns (tuple(uint256 id, string name, string ipfsHash, uint256 priceWei, address owner, uint256 totalRating, uint256 totalReviews, bool exists))",
  "function getAllModels() external view returns (tuple(uint256 id, string name, string ipfsHash, uint256 priceWei, address owner, uint256 totalRating, uint256 totalReviews, bool exists)[])",
  "function getPurchasedModels(address user) external view returns (uint256[])",
  "function removeModel(uint256 modelId) external",
  "function modelCount() external view returns (uint256)",
  "function licenseCount() external view returns (uint256)",
  "function licenseModel(uint256 tokenId) external view returns (uint256)",
  "function accessLicenseOf(address buyer, uint256 modelId) external view returns (uint256)",
  "function ownerOf(uint256 tokenId) external view returns (address)",
  "function pendingTokenWithdrawals(address owner, address token) external view returns (uint256)",
  "event ModelRegistered(uint256 indexed modelId, address indexed owner, string ipfsHash)",
  "event ModelPurchased(uint256 indexed modelId, address indexed buyer, uint256 price)",
  "event TokenModelPurchased(uint256 indexed modelId, address indexed buyer, address indexed token, uint256 amount)",
  "event AccessLicenseMinted(uint256 indexed tokenId, uint256 indexed modelId, address indexed buyer)",
];

// Deployed contract address (set after deployment)
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';
export const ERC20_TOKEN_ADDRESS = import.meta.env.VITE_ERC20_TOKEN_ADDRESS || '';
const ZERO_ADDRESS_RE = /^0x0{40}$/i;
export const SUPPORTED_CHAIN_IDS = (import.meta.env.VITE_ALLOWED_CHAIN_IDS || '0x7a69,0xaa36a7')
  .split(',')
  .map((chainId) => chainId.trim().toLowerCase())
  .filter(Boolean);

export function isConfiguredAddress(address) {
  return Boolean(address && !ZERO_ADDRESS_RE.test(address));
}

export async function ensureSupportedChain() {
  if (!window.ethereum) throw new Error('MetaMask is required')
  const chainId = (await window.ethereum.request({ method: 'eth_chainId' })).toLowerCase()
  if (!SUPPORTED_CHAIN_IDS.includes(chainId)) {
    throw new Error(`Unsupported network ${chainId}. Allowed chains: ${SUPPORTED_CHAIN_IDS.join(', ')}`)
  }
  return chainId
}

async function readJsonResponse(res) {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload?.error) {
    throw new Error(payload?.details || payload?.error || `Request failed with status ${res.status}`);
  }
  return payload;
}

// ─── Backend API helpers ───
export const api = {
  // Auth
  async getNonce(walletAddress) {
    const res = await fetch(`${BACKEND_URL}/api/auth/nonce/${walletAddress}`);
    return res.json();
  },

  async authenticateWallet(walletAddress, signature, nonce) {
    const res = await fetch(`${BACKEND_URL}/api/auth/wallet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ walletAddress, signature, nonce }),
    });
    return res.json();
  },

  async registerUser(walletAddress) {
    const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ walletAddress }),
    });
    return res.json();
  },

  // Models
  async getModels(category, search) {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search) params.set('search', search);
    const res = await fetch(`${BACKEND_URL}/api/models?${params}`);
    return res.json();
  },

  async getModel(id) {
    const res = await fetch(`${BACKEND_URL}/api/models/${id}`);
    return res.json();
  },

  async registerModel(data, token) {
    const res = await fetch(`${BACKEND_URL}/api/models/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return readJsonResponse(res);
  },

  async uploadModelFile(file, token) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${BACKEND_URL}/api/storage/model`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    return readJsonResponse(res);
  },

  async recordTransaction(data, token) {
    const res = await fetch(`${BACKEND_URL}/api/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return readJsonResponse(res);
  },

  // Transactions
  async getTransactions(token) {
    const res = await fetch(`${BACKEND_URL}/api/transactions`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    });
    return res.json();
  },

  // Admin
  async getAdminStats(token) {
    const res = await fetch(`${BACKEND_URL}/api/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    });
    return res.json();
  },

  async adminRemoveModel(modelId, token) {
    const res = await fetch(`${BACKEND_URL}/api/admin/models/${modelId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    });
    return res.json();
  },

  // Reviews
  async getReviews(modelId) {
    const res = await fetch(`${BACKEND_URL}/api/reviews/${modelId}`);
    return res.json();
  },

  async postReview(modelId, data, token) {
    const res = await fetch(`${BACKEND_URL}/api/reviews/${modelId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return res.json();
  },
};

// ─── AI Engine helpers ───
export const aiEngine = {
  async fraudDetection(data) {
    const res = await fetch(`${AI_ENGINE_URL}/execute/fraud-detection`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async malwareScan(data) {
    const res = await fetch(`${AI_ENGINE_URL}/execute/malware-scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async chatbot(message) {
    const res = await fetch(`${AI_ENGINE_URL}/execute/chatbot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });
    return res.json();
  },

  async imageRecognition(imageBase64) {
    const res = await fetch(`${AI_ENGINE_URL}/execute/image-recognition`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_base64: imageBase64 }),
    });
    return res.json();
  },

  async threatIntelligence(query) {
    const res = await fetch(`${AI_ENGINE_URL}/execute/threat-intelligence`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    return res.json();
  },

  async health() {
    const res = await fetch(`${AI_ENGINE_URL}/health`);
    return res.json();
  },
};
