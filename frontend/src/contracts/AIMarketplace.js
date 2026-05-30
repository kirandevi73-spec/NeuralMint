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
  "function hasPurchased(address, uint256) external view returns (bool)",
  "function pendingWithdrawals(address) external view returns (uint256)",
  "function pendingTokenWithdrawals(address owner, address token) external view returns (uint256)",
  "function modelCount() external view returns (uint256)",
  "event ModelRegistered(uint256 indexed modelId, address indexed owner, string ipfsHash)",
  "event ModelPurchased(uint256 indexed modelId, address indexed buyer, uint256 price)",
  "event TokenModelPurchased(uint256 indexed modelId, address indexed buyer, address indexed token, uint256 amount)",
  "event TokenFundsWithdrawn(address indexed owner, address indexed token, uint256 amount)",
  "event FundsWithdrawn(address indexed owner, uint256 amount)"
]

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000"
export const ERC20_TOKEN_ADDRESS = import.meta.env.VITE_ERC20_TOKEN_ADDRESS || "0x0000000000000000000000000000000000000000"

export const SEPOLIA_CHAIN_ID = "0xaa36a7" // 11155111
