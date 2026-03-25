# YOLO Dog Breed Detection

โปรเจกนี้เป็นระบบตรวจจับและจำแนกสายพันธุ์สุนัขโดยใช้ YOLO11 ประกอบด้วย 4 ส่วนหลัก:
- **Training Model** สำหรับเทรนโมเดล
- **Detection/Testing** สำหรับทดสอบโมเดล  
- **FastAPI Backend** สำหรับ REST API
- **Next.js Web App** สำหรับเว็บแอปพลิเคชัน

## สายพันธุ์สุนัขที่รองรับ
- French Bulldog (ฝรั่งเศสบูลด็อก)
- German Shepherd (เยอรมันเชพเพิร์ด)
- Golden Retriever (โกลเด้นรีทรีฟเวอร์)

## การติดตั้ง

### 1. สร้าง Virtual Environment
```bash
python -m venv .venv
```

### 2. เปิดใช้ Virtual Environment
**Windows:**
```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS/Linux:**
```bash
source .venv/bin/activate
```

### 3. ติดตั้ง Dependencies สำหรับ PyTorch/YOLO
```bash
pip install ultralytics opencv-python pillow numpy
```

### 4. ติดตั้ง Dependencies สำหรับ FastAPI
```bash
cd fastapi
pip install -r requirements.txt
cd ..
```

### 5. ติดตั้ง Dependencies สำหรับ Web App
```bash
cd web
npm install
cd ..
```

## 🚀 การใช้งาน

### 1. การเทรนโมเดล (Training)

เทรนโมเดล YOLO11n กับชุดข้อมูลสุนัข 3 สายพันธุ์:

```bash
python train.py
```

**รายละเอียดการเทรน:**
- โมเดลพื้นฐาน: YOLO11n (yolo11n.pt)
- ข้อมูลเทรน: datasets/data.yaml
- จำนวน epochs: 100
- ขนาดภาพ: 640x640 pixels
- Device: CPU (สามารถเปลี่ยนเป็น GPU ได้)

**ไฟล์โมเดลที่เทรนแล้วจะถูกบันทึกที่:**
```
runs/detect/train/weights/best.pt
```

### 2. การทดสอบโมเดล (Testing/Detection)

ทดสอบโมเดลกับรูปภาพ:

```bash
python detect.py
```

**การตั้งค่าการตรวจจับ:**
- Confidence threshold: 0.7
- IoU threshold: 0.7  
- Maximum detections: 100
- ไฟล์ทดสอบ: original/007.jpg

**การปรับแต่งการตรวจจับ:**
```python
results = model(
    "path/to/image.jpg",
    conf=0.7,      # ค่าความมั่นใจ (0.0-1.0)
    iou=0.7,       # IoU threshold สำหรับ NMS
    max_det=100,   # จำนวนการตรวจจับสูงสุด
    verbose=True   # แสดงข้อมูลการตรวจจับ
)
```

### 3. การรัน API (FastAPI Backend)

#### วิธีที่ 1: รันโดยตรง
```bash
cd fastapi
python main.py
```

#### วิธีที่ 2: ใช้ Uvicorn
```bash
cd fastapi
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### วิธีที่ 3: ใช้ Batch Script (Windows)
```bash
cd fastapi
start_server.bat
```

**API จะรันที่:** http://localhost:8000

**API Endpoints:**
- `POST /detect-upload/` - อัปโหลดรูปภาพเพื่อตรวจจับ
- `POST /detect-url/` - ตรวจจับจาก URL ของรูปภาพ 
- `GET /results/{filename}` - ดาวน์โหลดผลลัพธ์ที่ตรวจจับแล้ว
- `GET /docs` - API Documentation (Swagger UI)

**ตัวอย่างการใช้ API:**
```bash
# อัปโหลดรูปภาพ
curl -X POST "http://localhost:8000/detect-upload/" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@image.jpg" \
  -F "confidence=0.7"

# ตรวจจับจาก URL
curl -X POST "http://localhost:8000/detect-url/" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/dog.jpg", "confidence": 0.7}'
```

### 4. การรันเว็บแอป (Next.js Frontend)

#### การรันในโหมด Development
```bash
cd web
npm run dev
```

#### การรันทั้ง Web App และ API พร้อมกัน
```bash
cd web
npm run dev:full
```

#### การ Build และ Deploy
```bash
cd web
npm run build
npm start
```

**เว็บแอปจะรันที่:** http://localhost:3000

## 📁 โครงสร้างโปรเจก

```
yolo/
├── train.py              # สคริปต์เทรนโมเดล
├── detect.py             # สคริปต์ทดสอบโมเดล
├── yolo11n.pt           # โมเดล YOLO11n ต้นฉบับ
├── datasets/            # ชุดข้อมูลเทรน
│   ├── data.yaml       # การตั้งค่าข้อมูล
│   ├── train/          # ข้อมูลเทรน
│   ├── valid/          # ข้อมูล validation
│   └── test/           # ข้อมูลทดสอบ
├── fastapi/            # FastAPI backend
│   ├── main.py         # API server
│   ├── requirements.txt # Python dependencies
│   └── start_server.bat # สคริปต์รัน server (Windows)
├── web/                # Next.js frontend
│   ├── package.json    # Node.js dependencies
│   ├── src/            # Source code
│   └── public/         # Static files
├── runs/               # ผลลัพธ์การเทรน
│   └── detect/
│       └── train/
│           └── weights/
│               └── best.pt  # โมเดลที่เทรนแล้ว
└── original/           # รูปภาพตัวอย่างสำหรับทดสอบ
```

## 🔧 การตั้งค่า

### การปรับแต่งการเทรน (train.py)
```python
model = YOLO("yolo11n.pt")
results = model.train(
    data="datasets/data.yaml", 
    epochs=100,          # จำนวน epochs
    imgsz=640,          # ขนาดภาพ
    device='cpu'        # 'cpu' หรือ 'cuda' สำหรับ GPU
)
```

### การปรับแต่ง API (fastapi/main.py)
- เปลี่ยน path ของโมเดล: `MODEL_PATH`
- ปรับ CORS settings สำหรับ frontend URL
- ตั้งค่า confidence threshold เริ่มต้น

### การปรับแต่ง Web App (web/)
- แก้ไข API URL ใน frontend code
- ปรับแต่ง UI components
- เพิ่ม features ใหม่ๆ

## 📊 ข้อมูลการเทรน

- **จำนวนคลาส:** 3 คลาส
- **ข้อมูลเทรน:** train/images และ train/labels
- **ข้อมูล validation:** valid/images และ valid/labels  
- **ข้อมูลทดสอบ:** test/images และ test/labels
- **รูปแบบ annotation:** YOLO format

## 🚨 หมายเหตุ

1. **GPU Training:** หากต้องการเทรนด้วย GPU ให้เปลี่ยน `device='cpu'` เป็น `device='cuda'`
2. **Model Path:** ตรวจสอบว่า path ของโมเดลใน API และ detection script ถูกต้อง
3. **CORS:** หากเปลี่ยน port ของ web app ให้อัปเดต CORS settings ใน FastAPI
4. **Virtual Environment:** ควรใช้ virtual environment เพื่อหลีกเลี่ยงปัญหา dependency conflicts

## 🆘 การแก้ไขปัญหา

### ปัญหาโมเดลไม่โหลด
```bash
# ตรวจสอบว่ามีไฟล์โมเดล
ls runs/detect/train/weights/best.pt

# หากไม่มี ให้เทรนโมเดลใหม่
python train.py
```

### ปัญหา API ไม่เชื่อมต่อ
```bash
# ตรวจสอบ port และ URL
netstat -an | grep 8000

# รีสตาร์ท API server
cd fastapi
python main.py
```

### ปัญหา Web App
```bash
# ล้าง cache และ reinstall
cd web
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

**สร้างโดย:** YOLO Dog Breed Detection System  
**เวอร์ชัน:** 1.0  
**อัปเดตล่าสุด:** มีนาคม 2026