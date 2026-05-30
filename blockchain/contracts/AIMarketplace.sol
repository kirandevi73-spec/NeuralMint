// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract AIMarketplace is ReentrancyGuard, Ownable, Pausable {
    using SafeERC20 for IERC20;

    string public constant name = "NeuralMint AI Access License";
    string public constant symbol = "NMAIL";

    struct Model {
        uint256 id;
        string name;
        string ipfsHash;
        uint256 priceWei;
        address payable owner;
        uint256 totalRating;
        uint256 totalReviews;
        bool exists;
    }

    struct Review {
        address reviewer;
        uint8 rating;
        string comment;
        uint256 timestamp;
    }

    uint256 public modelCount;
    uint256 public licenseCount;
    mapping(uint256 => Model) public models;
    mapping(uint256 => Review[]) public modelReviews;
    mapping(address => uint256[]) public purchasedModels;
    mapping(address => mapping(uint256 => bool)) public hasPurchased;
    mapping(uint256 => uint256) public licenseModel;
    mapping(address => mapping(uint256 => uint256)) public accessLicenseOf;
    mapping(uint256 => address) private licenseOwners;
    mapping(address => uint256) private licenseBalances;
    mapping(uint256 => address) private tokenApprovals;
    mapping(address => mapping(address => bool)) private operatorApprovals;
    mapping(address => uint256) public pendingWithdrawals;
    mapping(address => mapping(address => uint256)) public pendingTokenWithdrawals;

    event ModelRegistered(uint256 indexed modelId, address indexed owner, string ipfsHash);
    event ModelPurchased(uint256 indexed modelId, address indexed buyer, uint256 price);
    event TokenModelPurchased(uint256 indexed modelId, address indexed buyer, address indexed token, uint256 amount);
    event FundsWithdrawn(address indexed owner, uint256 amount);
    event TokenFundsWithdrawn(address indexed owner, address indexed token, uint256 amount);
    event ModelReviewed(uint256 indexed modelId, address indexed reviewer, uint8 rating);
    event ModelRemoved(uint256 indexed modelId);
    event AccessLicenseMinted(uint256 indexed tokenId, uint256 indexed modelId, address indexed buyer);
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
    event ApprovalForAll(address indexed owner, address indexed operator, bool approved);

    constructor() Ownable(msg.sender) {}

    function registerModel(
        string memory modelName,
        string memory ipfsHash,
        uint256 priceWei
    ) external whenNotPaused returns (uint256) {
        require(priceWei > 0, "Price must be greater than 0");
        require(bytes(modelName).length > 0, "Name cannot be empty");
        require(bytes(ipfsHash).length > 0, "IPFS hash cannot be empty");

        modelCount++;
        models[modelCount] = Model({
            id: modelCount,
            name: modelName,
            ipfsHash: ipfsHash,
            priceWei: priceWei,
            owner: payable(msg.sender),
            totalRating: 0,
            totalReviews: 0,
            exists: true
        });

        emit ModelRegistered(modelCount, msg.sender, ipfsHash);
        return modelCount;
    }

    function buyModel(uint256 modelId) external payable nonReentrant whenNotPaused {
        Model storage model = models[modelId];
        require(model.exists, "Model does not exist");
        require(msg.sender != model.owner, "Cannot buy your own model");
        require(msg.value == model.priceWei, "Incorrect ETH amount");
        require(!hasPurchased[msg.sender][modelId], "Already purchased");

        hasPurchased[msg.sender][modelId] = true;
        purchasedModels[msg.sender].push(modelId);
        pendingWithdrawals[model.owner] += msg.value;
        _mintAccessLicense(modelId, msg.sender);

        emit ModelPurchased(modelId, msg.sender, msg.value);
    }

    function buyModelWithToken(
        uint256 modelId,
        address token,
        uint256 amount
    ) external nonReentrant whenNotPaused {
        Model storage model = models[modelId];
        require(model.exists, "Model does not exist");
        require(token != address(0), "Token address required");
        require(msg.sender != model.owner, "Cannot buy your own model");
        require(amount == model.priceWei, "Incorrect token amount");
        require(!hasPurchased[msg.sender][modelId], "Already purchased");

        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        hasPurchased[msg.sender][modelId] = true;
        purchasedModels[msg.sender].push(modelId);
        pendingTokenWithdrawals[model.owner][token] += amount;
        _mintAccessLicense(modelId, msg.sender);

        emit TokenModelPurchased(modelId, msg.sender, token, amount);
    }

    function withdrawFunds() external nonReentrant whenNotPaused {
        uint256 amount = pendingWithdrawals[msg.sender];
        require(amount > 0, "No funds to withdraw");

        pendingWithdrawals[msg.sender] = 0;
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Transfer failed");

        emit FundsWithdrawn(msg.sender, amount);
    }

    function withdrawTokenFunds(address token) external nonReentrant whenNotPaused {
        require(token != address(0), "Token address required");
        uint256 amount = pendingTokenWithdrawals[msg.sender][token];
        require(amount > 0, "No token funds to withdraw");

        pendingTokenWithdrawals[msg.sender][token] = 0;
        IERC20(token).safeTransfer(msg.sender, amount);

        emit TokenFundsWithdrawn(msg.sender, token, amount);
    }

    function reviewModel(
        uint256 modelId,
        uint8 rating,
        string memory comment
    ) external whenNotPaused {
        require(models[modelId].exists, "Model does not exist");
        require(hasPurchased[msg.sender][modelId], "Must purchase model first");
        require(rating >= 1 && rating <= 5, "Rating must be 1-5");

        modelReviews[modelId].push(Review({
            reviewer: msg.sender,
            rating: rating,
            comment: comment,
            timestamp: block.timestamp
        }));

        models[modelId].totalRating += rating;
        models[modelId].totalReviews++;

        emit ModelReviewed(modelId, msg.sender, rating);
    }

    function getModel(uint256 modelId) external view returns (Model memory) {
        require(models[modelId].exists, "Model does not exist");
        return models[modelId];
    }

    function getAllModels() external view returns (Model[] memory) {
        Model[] memory allModels = new Model[](modelCount);
        for (uint256 i = 1; i <= modelCount; i++) {
            allModels[i - 1] = models[i];
        }
        return allModels;
    }

    function getModelReviews(uint256 modelId) external view returns (Review[] memory) {
        return modelReviews[modelId];
    }

    function getPurchasedModels(address user) external view returns (uint256[] memory) {
        return purchasedModels[user];
    }

    function balanceOf(address owner) external view returns (uint256) {
        require(owner != address(0), "Zero address");
        return licenseBalances[owner];
    }

    function ownerOf(uint256 tokenId) public view returns (address) {
        address owner = licenseOwners[tokenId];
        require(owner != address(0), "License does not exist");
        return owner;
    }

    function approve(address to, uint256 tokenId) external {
        address owner = ownerOf(tokenId);
        require(msg.sender == owner || operatorApprovals[owner][msg.sender], "Not authorized");
        tokenApprovals[tokenId] = to;
        emit Approval(owner, to, tokenId);
    }

    function getApproved(uint256 tokenId) external view returns (address) {
        ownerOf(tokenId);
        return tokenApprovals[tokenId];
    }

    function setApprovalForAll(address operator, bool approved) external {
        operatorApprovals[msg.sender][operator] = approved;
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    function isApprovedForAll(address owner, address operator) external view returns (bool) {
        return operatorApprovals[owner][operator];
    }

    function transferFrom(address from, address to, uint256 tokenId) public {
        address owner = ownerOf(tokenId);
        require(owner == from, "Incorrect owner");
        require(to != address(0), "Zero address");
        require(
            msg.sender == owner || tokenApprovals[tokenId] == msg.sender || operatorApprovals[owner][msg.sender],
            "Not authorized"
        );

        delete tokenApprovals[tokenId];
        licenseBalances[from]--;
        licenseBalances[to]++;
        licenseOwners[tokenId] = to;
        emit Transfer(from, to, tokenId);
    }

    function safeTransferFrom(address from, address to, uint256 tokenId) external {
        transferFrom(from, to, tokenId);
    }

    function safeTransferFrom(address from, address to, uint256 tokenId, bytes calldata) external {
        transferFrom(from, to, tokenId);
    }

    function _mintAccessLicense(uint256 modelId, address buyer) internal {
        licenseCount++;
        licenseModel[licenseCount] = modelId;
        accessLicenseOf[buyer][modelId] = licenseCount;
        licenseOwners[licenseCount] = buyer;
        licenseBalances[buyer]++;
        emit Transfer(address(0), buyer, licenseCount);
        emit AccessLicenseMinted(licenseCount, modelId, buyer);
    }

    function removeModel(uint256 modelId) external onlyOwner {
        require(models[modelId].exists, "Model does not exist");
        models[modelId].exists = false;
        emit ModelRemoved(modelId);
    }

    function pauseMarketplace() external onlyOwner {
        _pause();
    }

    function unpauseMarketplace() external onlyOwner {
        _unpause();
    }
}
