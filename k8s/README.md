# NeuralMint Kubernetes Deployment

These manifests provide the Kubernetes scaling layer from the project brief.

Apply in order:

```bash
kubectl apply -f namespace.yaml
kubectl apply -f configmap.yaml
cp secret.example.yaml secret.yaml
# Edit secret.yaml with real credentials before applying it.
kubectl apply -f secret.yaml
kubectl apply -f mongodb.yaml
kubectl apply -f ai-engine.yaml
kubectl apply -f backend.yaml
kubectl apply -f frontend.yaml
```

Build and push the images first, or change the image names to your registry:

```bash
docker build -t neuralmint/frontend:latest ../frontend
docker build -t neuralmint/backend:latest ../backend
docker build -t neuralmint/ai-engine:latest ../ai-engine
```

For production, replace the MongoDB `emptyDir` with a persistent volume claim and point frontend config values to your public backend and AI engine URLs.
