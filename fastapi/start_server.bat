@echo off
echo Installing FastAPI dependencies...
cd /d E:\yolo\fastapi
pip install -r requirements.txt

echo Starting FastAPI server...
python main.py