from ultralytics import YOLO

# Load a COCO-pretrained YOLO11n model
model = YOLO("./runs/detect/train/weights/best.pt")

# Run inference with adjusted parameters to reduce duplicate detections
results = model(
    "./original/007.jpg",
    conf=0.7,      # Increase confidence threshold (default: 0.25)
    iou=0.7,       # Increase IoU threshold for NMS (default: 0.5)
    max_det=100,   # Limit maximum detections
    verbose=True   # Show detection info
)

# Display results
results[0].show()  # Display the results

# Print detection information to debug
print(f"Number of detections: {len(results[0].boxes.xyxy)}")
for i, box in enumerate(results[0].boxes):
    conf = box.conf.item()
    cls = int(box.cls.item())
    print(f"Detection {i+1}: Class={cls}, Confidence={conf:.3f}")

# # Train the model on the COCO8 example dataset for 100 epochs
# results = model.train(data="coco8.yaml", epochs=100, imgsz=640)

# # Run inference with the YOLO11n model on the 'bus.jpg' image
# results = model("path/to/bus.jpg")