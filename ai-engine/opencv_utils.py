import base64
import numpy as np

try:
    import cv2
    CV2_AVAILABLE = True
except ImportError:
    cv2 = None
    CV2_AVAILABLE = False

def decode_base64_image(b64_str: str):
    """Decode base64 string to an OpenCV image when cv2 is installed."""
    try:
        img_bytes = base64.b64decode(b64_str)
        img_array = np.frombuffer(img_bytes, dtype=np.uint8)
        if CV2_AVAILABLE:
            image = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
            if image is None:
                raise ValueError("OpenCV could not decode image bytes")
            return image
        return img_array
    except Exception as e:
        raise ValueError(f"Failed to decode image: {e}")

def encode_image_to_base64(img_array) -> str:
    """Encode numpy array to base64 string"""
    try:
        img_bytes = img_array.tobytes()
        return base64.b64encode(img_bytes).decode("utf-8")
    except Exception as e:
        raise ValueError(f"Failed to encode image: {e}")

def preprocess_for_model(img_array, size=(224, 224)):
    """Preprocess image for model inference."""
    if CV2_AVAILABLE and getattr(img_array, "ndim", 0) >= 2:
        img_array = cv2.resize(img_array, size, interpolation=cv2.INTER_AREA)
    normalized = img_array.astype(np.float32) / 255.0
    return normalized
