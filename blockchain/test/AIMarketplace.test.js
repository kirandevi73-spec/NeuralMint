const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AIMarketplace", function () {
  let marketplace, owner, buyer, seller;

  beforeEach(async function () {
    [owner, buyer, seller] = await ethers.getSigners();
    const AIMarketplace = await ethers.getContractFactory("AIMarketplace");
    marketplace = await AIMarketplace.deploy();
    await marketplace.waitForDeployment();
  });

  describe("registerModel", function () {
    it("should register a new model", async function () {
      const tx = await marketplace.connect(seller).registerModel("Test Model", "QmHash123", ethers.parseEther("0.05"));
      await tx.wait();
      const model = await marketplace.getModel(1);
      expect(model.name).to.equal("Test Model");
      expect(model.priceWei).to.equal(ethers.parseEther("0.05"));
      expect(model.owner).to.equal(seller.address);
    });

    it("should revert if price is 0", async function () {
      await expect(marketplace.registerModel("Test", "QmHash", 0)).to.be.revertedWith("Price must be greater than 0");
    });

    it("should emit ModelRegistered event", async function () {
      await expect(marketplace.connect(seller).registerModel("Test", "QmHash", ethers.parseEther("0.01")))
        .to.emit(marketplace, "ModelRegistered")
        .withArgs(1, seller.address, "QmHash");
    });
  });

  describe("buyModel", function () {
    beforeEach(async function () {
      await marketplace.connect(seller).registerModel("Test Model", "QmHash", ethers.parseEther("0.05"));
    });

    it("should allow buying a model", async function () {
      await marketplace.connect(buyer).buyModel(1, { value: ethers.parseEther("0.05") });
      expect(await marketplace.hasPurchased(buyer.address, 1)).to.be.true;
      expect(await marketplace.ownerOf(1)).to.equal(buyer.address);
      expect(await marketplace.licenseModel(1)).to.equal(1);
      expect(await marketplace.accessLicenseOf(buyer.address, 1)).to.equal(1);
    });

    it("should revert if buyer is the owner", async function () {
      await expect(marketplace.connect(seller).buyModel(1, { value: ethers.parseEther("0.05") }))
        .to.be.revertedWith("Cannot buy your own model");
    });

    it("should revert with incorrect ETH amount", async function () {
      await expect(marketplace.connect(buyer).buyModel(1, { value: ethers.parseEther("0.01") }))
        .to.be.revertedWith("Incorrect ETH amount");
    });

    it("should allow buying a model with an ERC-20 token", async function () {
      const MockERC20 = await ethers.getContractFactory("MockERC20");
      const token = await MockERC20.deploy();
      await token.waitForDeployment();

      const price = ethers.parseEther("0.05");
      await token.transfer(buyer.address, price);
      await token.connect(buyer).approve(await marketplace.getAddress(), price);

      await expect(marketplace.connect(buyer).buyModelWithToken(1, await token.getAddress(), price))
        .to.emit(marketplace, "TokenModelPurchased")
        .withArgs(1, buyer.address, await token.getAddress(), price);

      expect(await marketplace.hasPurchased(buyer.address, 1)).to.be.true;
      expect(await marketplace.ownerOf(1)).to.equal(buyer.address);
      expect(await marketplace.pendingTokenWithdrawals(seller.address, await token.getAddress())).to.equal(price);
    });
  });

  describe("withdrawFunds", function () {
    it("should allow seller to withdraw", async function () {
      await marketplace.connect(seller).registerModel("Test", "QmHash", ethers.parseEther("0.05"));
      await marketplace.connect(buyer).buyModel(1, { value: ethers.parseEther("0.05") });
      const balBefore = await ethers.provider.getBalance(seller.address);
      await marketplace.connect(seller).withdrawFunds();
      const balAfter = await ethers.provider.getBalance(seller.address);
      expect(balAfter).to.be.greaterThan(balBefore);
    });

    it("should allow seller to withdraw ERC-20 payments", async function () {
      const MockERC20 = await ethers.getContractFactory("MockERC20");
      const token = await MockERC20.deploy();
      await token.waitForDeployment();

      const price = ethers.parseEther("0.05");
      await marketplace.connect(seller).registerModel("Token Model", "QmHash", price);
      await token.transfer(buyer.address, price);
      const tokenAddress = await token.getAddress();
      await token.connect(buyer).approve(await marketplace.getAddress(), price);
      await marketplace.connect(buyer).buyModelWithToken(1, tokenAddress, price);

      await expect(() => marketplace.connect(seller).withdrawTokenFunds(tokenAddress))
        .to.changeTokenBalances(token, [marketplace, seller], [-price, price]);
    });
  });

  describe("reviewModel", function () {
    it("should allow review after purchase", async function () {
      await marketplace.connect(seller).registerModel("Test", "QmHash", ethers.parseEther("0.05"));
      await marketplace.connect(buyer).buyModel(1, { value: ethers.parseEther("0.05") });
      await marketplace.connect(buyer).reviewModel(1, 5, "Great model!");
      const model = await marketplace.getModel(1);
      expect(model.totalReviews).to.equal(1);
    });

    it("should revert if not purchased", async function () {
      await marketplace.connect(seller).registerModel("Test", "QmHash", ethers.parseEther("0.05"));
      await expect(marketplace.connect(buyer).reviewModel(1, 5, "Review"))
        .to.be.revertedWith("Must purchase model first");
    });
  });

  describe("Admin functions", function () {
    it("should allow owner to remove model", async function () {
      await marketplace.connect(seller).registerModel("Test", "QmHash", ethers.parseEther("0.05"));
      await marketplace.removeModel(1);
      await expect(marketplace.getModel(1)).to.be.revertedWith("Model does not exist");
    });

    it("should allow owner to pause/unpause", async function () {
      await marketplace.pauseMarketplace();
      await expect(marketplace.connect(seller).registerModel("Test", "QmHash", ethers.parseEther("0.05")))
        .to.be.reverted;
      await marketplace.unpauseMarketplace();
    });
  });
});
