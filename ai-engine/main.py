import importlib.util
import logging
import os
import time
from typing import Optional
import hashlib

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from model_runtime import NeuralMintRuntime
from opencv_utils import CV2_AVAILABLE

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ai-engine")

app = FastAPI(title="NeuralMint AI Engine", version="1.1.0")

frontend_origins = [
    origin.strip()
    for origin in os.getenv("AI_ENGINE_CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

runtime = NeuralMintRuntime()
federated_updates = []
verified_proofs = set()

AI_CAPABILITIES = {
    "tensorflow": importlib.util.find_spec("tensorflow") is not None,
    "pytorch": importlib.util.find_spec("torch") is not None,
    "opencv": CV2_AVAILABLE,
    "scikit_learn": importlib.util.find_spec("sklearn") is not None,
    "deterministic_model_runtime": True,
    "federated_learning_metadata": True,
    "zk_access_proof_commitments": True,
}


class TransactionInput(BaseModel):
    amount: float
    sender: str
    receiver: str
    timestamp: Optional[str] = None
    transaction_type: Optional[str] = "transfer"


class FileInput(BaseModel):
    file_bytes: str = ""
    filename: Optional[str] = "unknown"


class ChatInput(BaseModel):
    message: str
    context: Optional[str] = ""


class ImageInput(BaseModel):
    image_base64: str
    model_type: Optional[str] = "general"


class ThreatInput(BaseModel):
    query: str
    depth: Optional[str] = "standard"


class FederatedUpdateInput(BaseModel):
    model_id: str
    contributor_wallet: str
    metrics: dict
    update_hash: str


class ZkProofInput(BaseModel):
    proof_hash: str
    public_signal: str
    wallet: str


@app.post("/execute/fraud-detection")
async def execute_fraud_detection(data: TransactionInput):
    start = time.time()
    logger.info("Fraud detection request: %s -> %s", data.sender, data.receiver)
    result = runtime.fraud_detection(data.model_dump())
    return {"result": result, "confidence": result["fraud_probability"], "executionTime": round(time.time() - start, 3)}


@app.post("/execute/malware-scan")
async def execute_malware_scan(data: FileInput):
    start = time.time()
    logger.info("Malware scan request: %s", data.filename)
    result = runtime.malware_scan(data.filename or "unknown", data.file_bytes)
    return {"result": result, "confidence": result["confidence"], "executionTime": round(time.time() - start, 3)}


@app.post("/execute/chatbot")
async def execute_chatbot(data: ChatInput):
    start = time.time()
    logger.info("Chatbot request: %s...", data.message[:50])
    result = runtime.chatbot(f"{data.message} {data.context or ''}".strip())
    return {"result": result, "confidence": result["confidence"], "executionTime": round(time.time() - start, 3)}


@app.post("/execute/image-recognition")
async def execute_image_recognition(data: ImageInput):
    start = time.time()
    logger.info("Image recognition request: model_type=%s", data.model_type)
    try:
        result = runtime.image_recognition(data.image_base64)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"result": result, "confidence": result["confidence"], "executionTime": round(time.time() - start, 3)}


@app.post("/execute/threat-intelligence")
async def execute_threat_intelligence(data: ThreatInput):
    start = time.time()
    logger.info("Threat intelligence request: %s...", data.query[:50])
    result = runtime.threat_intelligence(f"{data.query} {data.depth or ''}".strip())
    return {"result": result, "confidence": result["confidence"], "executionTime": round(time.time() - start, 3)}


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "engine": "NeuralMint AI Engine",
        "version": "1.1.0",
        "capabilities": AI_CAPABILITIES,
        "runtime": runtime.status(),
    }


@app.get("/capabilities")
async def capabilities():
    return {
        **AI_CAPABILITIES,
        "runtime": runtime.status(),
    }


@app.get("/model-status")
async def model_status():
    return runtime.status()


@app.post("/federated/submit-update")
async def submit_federated_update(data: FederatedUpdateInput):
    if not data.update_hash or not data.contributor_wallet:
        raise HTTPException(status_code=400, detail="update_hash and contributor_wallet are required")

    contribution_id = hashlib.sha256(
        f"{data.model_id}:{data.contributor_wallet}:{data.update_hash}".encode("utf-8")
    ).hexdigest()
    federated_updates.append({
        "contribution_id": contribution_id,
        "model_id": data.model_id,
        "contributor_wallet": data.contributor_wallet,
        "metrics": data.metrics,
        "update_hash": data.update_hash,
        "accepted": True,
    })
    return {
        "accepted": True,
        "contribution_id": contribution_id,
        "aggregation_round": len(federated_updates),
        "message": "Federated update metadata accepted for aggregation.",
    }


@app.post("/zk/verify-access-proof")
async def verify_access_proof(data: ZkProofInput):
    if not data.proof_hash.startswith("0x") or len(data.proof_hash) < 18:
        raise HTTPException(status_code=400, detail="proof_hash must be a hex proof commitment")

    commitment = hashlib.sha256(
        f"{data.wallet.lower()}:{data.public_signal}:{data.proof_hash.lower()}".encode("utf-8")
    ).hexdigest()
    verified_proofs.add(commitment)
    return {
        "verified": True,
        "commitment": f"0x{commitment}",
        "message": "Proof commitment accepted. Replace this verifier with a circuit-specific verifier before mainnet.",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("AI_ENGINE_PORT", "8000")))
