require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const AIModel = require("./models/AIModel");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/ai-marketplace";

const seedModels = [
  {
    name: "Sentinel-X Fraud Detection",
    category: "Fraud Detection",
    description: "Advanced anomaly detection AI utilizing multi-layered neural networks to identify high-risk transaction patterns across DeFi protocols and Layer 2 rollups. Trained on 2.1M flagged transactions.",
    priceETH: 0.05,
    ipfsHash: "QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX",
    ownerWallet: "0x71c7656ec7ab88b098defb751b7401b5f6d8976f",
    rating: 4.8,
    totalReviews: 127
  },
  {
    name: "ShadowCrawler Malware AI",
    category: "Cybersecurity",
    description: "Specialized deep learning model for real-time malware detection and classification. Fine-tuned on darknet threat datasets for vulnerability assessment and zero-day exploit identification.",
    priceETH: 0.03,
    ipfsHash: "QmW2WQi7j6c7UgJTarActp7tDNikE4B2qXtFCfLPdsgaTQ",
    ownerWallet: "0x2546bcd3c84621e976d8185a91a922ae77ecec30",
    rating: 4.5,
    totalReviews: 89
  },
  {
    name: "OmniDialog Customer Chatbot",
    category: "Chatbot",
    description: "Highly efficient 7B parameter conversational agent optimized for edge devices and encrypted communications. Supports multi-language customer support with context-aware responses.",
    priceETH: 0.02,
    ipfsHash: "QmYwAPJzv5CZsnN625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
    ownerWallet: "0x71c7656ec7ab88b098defb751b7401b5f6d8976f",
    rating: 4.2,
    totalReviews: 203
  },
  {
    name: "BioScan Medical Vision AI",
    category: "Healthcare",
    description: "Computer vision model trained on encrypted medical imaging datasets for secure, privacy-preserving diagnostic assistance. Supports X-ray, MRI, and CT scan analysis with 97.3% accuracy.",
    priceETH: 0.08,
    ipfsHash: "QmPZ9gcCEpqKTo6aq61g2nXGUhM4iCL3ewB6LDXZCtioEB",
    ownerWallet: "0x4f2f0d9f4c3e8a7d0ea1b0c6d5f9e3a2b1c7d8e9",
    rating: 4.9,
    totalReviews: 56
  },
  {
    name: "ThreatNet Intelligence AI",
    category: "Dark Web Monitoring",
    description: "Advanced threat intelligence engine monitoring decentralized darknet forums, encrypted channels, and onion services. Provides real-time threat reports with risk scoring and IOC extraction.",
    priceETH: 0.1,
    ipfsHash: "QmSsYRx3LpDAb1GZQm7zZ1AuHZjfbPkD6J7s9r5bBaa3z8",
    ownerWallet: "0x2546bcd3c84621e976d8185a91a922ae77ecec30",
    rating: 4.7,
    totalReviews: 34
  },
  {
    name: "PulseSentiment Marketing AI",
    category: "Marketing",
    description: "Sentiment analysis engine processing social media feeds, blockchain governance forums, and crypto community channels. Provides market sentiment scoring and trend prediction.",
    priceETH: 0.015,
    ipfsHash: "QmUNLLsPACCz1vLxQVkXqqLX5R1X345qqfHbsf67hvA3Nn",
    ownerWallet: "0x4f2f0d9f4c3e8a7d0ea1b0c6d5f9e3a2b1c7d8e9",
    rating: 4.1,
    totalReviews: 145
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");
    await AIModel.deleteMany({});
    console.log("Cleared existing models");
    const created = await AIModel.insertMany(seedModels);
    console.log(`Seeded ${created.length} AI models`);
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
