from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import Image
import numpy as np
import io
import os
import uuid
from ultralytics import YOLO
import cv2
import requests
from pydantic import BaseModel

app = FastAPI(title="YOLO Dog Breed Detection API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],  # Next.js frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load YOLO model
MODEL_PATH = "../runs/detect/train/weights/best.pt"  # Path to your trained model
if not os.path.exists(MODEL_PATH):
    MODEL_PATH = "../yolo11n.pt"  # fallback to default model

try:
    model = YOLO(MODEL_PATH)
    print(f"Model loaded successfully from {MODEL_PATH}")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

# Create upload directory
UPLOAD_DIR = "uploads"
RESULT_DIR = "results"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(RESULT_DIR, exist_ok=True)

class URLRequest(BaseModel):
    url: str
    confidence: float = 0.7  # Default confidence threshold

class UploadRequest(BaseModel):
    confidence: float = 0.7  # Default confidence threshold

class DetectionResult(BaseModel):
    filename: str
    result_image: str
    detections: list
    confidence_scores: list

@app.get("/")
async def root():
    return {"message": "YOLO Dog Breed Detection API is running!"}

@app.post("/detect/upload", response_model=DetectionResult)
async def detect_from_upload(file: UploadFile = File(...), confidence: float = 0.7):
    """Detect dog breeds from uploaded image file"""
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    # Validate confidence threshold
    if not (0.0 <= confidence <= 1.0):
        raise HTTPException(status_code=400, detail="Confidence must be between 0.0 and 1.0")
    
    try:
        # Read and save uploaded file
        file_id = str(uuid.uuid4())
        file_extension = os.path.splitext(file.filename)[1]
        input_filename = f"{file_id}{file_extension}"
        input_path = os.path.join(UPLOAD_DIR, input_filename)
        
        content = await file.read()
        with open(input_path, "wb") as f:
            f.write(content)
        
        # Run YOLO detection
        results = model(input_path,
                    conf=confidence,    # Use dynamic confidence threshold
                    iou=0.7,           # IoU threshold for NMS (default: 0.5)
                    max_det=100,       # Limit maximum detections
                    verbose=True       # Show detection info
                )
        
        # Process results
        detections = []
        confidence_scores = []
        
        if results and len(results) > 0:
            result = results[0]
            
            # Extract detection info
            if hasattr(result, 'boxes') and result.boxes is not None:
                boxes = result.boxes
                for i, box in enumerate(boxes):
                    if hasattr(box, 'cls') and hasattr(box, 'conf'):
                        class_id = int(box.cls.item()) if hasattr(box.cls, 'item') else int(box.cls)
                        confidence = float(box.conf.item()) if hasattr(box.conf, 'item') else float(box.conf)
                        
                        class_name = model.names[class_id] if class_id < len(model.names) else "Unknown"
                        
                        detections.append(class_name)
                        confidence_scores.append(confidence)
            
            # Save result image
            result_filename = f"result_{file_id}.jpg"
            result_path = os.path.join(RESULT_DIR, result_filename)
            
            # Get annotated image
            annotated_img = result.plot()
            cv2.imwrite(result_path, annotated_img)
            
            return DetectionResult(
                filename=input_filename,
                result_image=result_filename,
                detections=detections,
                confidence_scores=confidence_scores
            )
        else:
            raise HTTPException(status_code=400, detail="No detections found")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")

@app.post("/detect/url", response_model=DetectionResult)
async def detect_from_url(request: URLRequest):
    """Detect dog breeds from image URL"""
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    # Validate confidence threshold
    if not (0.0 <= request.confidence <= 1.0):
        raise HTTPException(status_code=400, detail="Confidence must be between 0.0 and 1.0")
    
    try:
        # Download image from URL
        response = requests.get(request.url, stream=True, timeout=10)
        response.raise_for_status()
        
        # Save downloaded image
        file_id = str(uuid.uuid4())
        input_filename = f"{file_id}.jpg"
        input_path = os.path.join(UPLOAD_DIR, input_filename)
        
        with open(input_path, "wb") as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)
        
        # Run YOLO detection
        results = model(input_path,
                    conf=request.confidence,    # Use dynamic confidence threshold
                    iou=0.7,                   # IoU threshold for NMS (default: 0.5)
                    max_det=100,               # Limit maximum detections
                    verbose=True               # Show detection info
                )
        
        # Process results (same as upload method)
        detections = []
        confidence_scores = []
        
        if results and len(results) > 0:
            result = results[0]
            
            # Extract detection info
            if hasattr(result, 'boxes') and result.boxes is not None:
                boxes = result.boxes
                for i, box in enumerate(boxes):
                    if hasattr(box, 'cls') and hasattr(box, 'conf'):
                        class_id = int(box.cls.item()) if hasattr(box.cls, 'item') else int(box.cls)
                        confidence = float(box.conf.item()) if hasattr(box.conf, 'item') else float(box.conf)
                        
                        class_name = model.names[class_id] if class_id < len(model.names) else "Unknown"
                        
                        detections.append(class_name)
                        confidence_scores.append(confidence)
            
            # Save result image
            result_filename = f"result_{file_id}.jpg"
            result_path = os.path.join(RESULT_DIR, result_filename)
            
            # Get annotated image
            annotated_img = result.plot()
            cv2.imwrite(result_path, annotated_img)
            
            return DetectionResult(
                filename=input_filename,
                result_image=result_filename,
                detections=detections,
                confidence_scores=confidence_scores
            )
        else:
            raise HTTPException(status_code=400, detail="No detections found")
            
    except requests.RequestException as e:
        raise HTTPException(status_code=400, detail=f"Failed to download image: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")

@app.get("/result/{filename}")
async def get_result_image(filename: str):
    """Get result image file"""
    file_path = os.path.join(RESULT_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Result image not found")
    return FileResponse(file_path)

@app.get("/classes")
async def get_classes():
    """Get available detection classes"""
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    return {"classes": list(model.names.values())}

@app.get("/parameters")
async def get_parameters():
    """Get current detection parameters and their ranges"""
    return {
        "confidence": {
            "default": 0.7,
            "min": 0.0,
            "max": 1.0,
            "step": 0.01,
            "description": "Confidence threshold for detections"
        },
        "iou": {
            "default": 0.7,
            "min": 0.0,
            "max": 1.0,
            "step": 0.01,
            "description": "IoU threshold for Non-Maximum Suppression"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)