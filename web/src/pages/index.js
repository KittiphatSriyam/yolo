import Head from "next/head";
import { useState } from "react";
import { 
  Upload, 
  Button, 
  Input, 
  Card, 
  Row, 
  Col, 
  Typography, 
  Space, 
  Alert, 
  Spin, 
  Tag, 
  Divider,
  Image,
  Slider,
  Form
} from "antd";
import { 
  UploadOutlined, 
  LinkOutlined, 
  SearchOutlined, 
  PictureOutlined 
} from "@ant-design/icons";

const { Title, Text, Paragraph } = Typography;
const { Dragger } = Upload;

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [uploadMethod, setUploadMethod] = useState("upload"); // "upload" or "url"
  const [confidence, setConfidence] = useState(0.7); // Confidence threshold

  // Handle file upload
  const handleFileUpload = async (file) => {
    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`http://localhost:8000/detect/upload?confidence=${confidence}`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(`เกิดข้อผิดพลาด: ${err.message}`);
    } finally {
      setLoading(false);
    }

    return false; // Prevent default upload behavior
  };

  // Handle URL detection
  const handleUrlDetection = async () => {
    if (!imageUrl.trim()) {
      setError("กรุณาใส่ URL ของรูปภาพ");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("http://localhost:8000/detect/url", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          url: imageUrl,
          confidence: confidence
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(`เกิดข้อผิดพลาด: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Reset everything
  const handleReset = () => {
    setResult(null);
    setError("");
    setImageUrl("");
    setConfidence(0.7); // Reset to default confidence
  };

  return (
    <>
      <Head>
        <title>Dog Breed Detection - YOLO</title>
        <meta name="description" content="Detect dog breeds using YOLO" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
        <Title level={1} style={{ textAlign: "center", marginBottom: "40px" }}>
          <PictureOutlined style={{ marginRight: "10px" }} />
          Dog Breed Detection
        </Title>
        
        <Row gutter={[24, 24]}>
          {/* Upload Section */}
          <Col xs={24} lg={12}>
            <Card title="อัพโหลดรูปภาพ" size="small">
              <Space direction="vertical" style={{ width: "100%" }}>
                {/* Confidence Threshold Setting */}
                <Card size="small" style={{ backgroundColor: "#f9f9f9" }}>
                  <Space direction="vertical" style={{ width: "100%" }}>
                    <Text strong>Confidence Threshold: {(confidence * 100).toFixed(0)}%</Text>
                    <Slider
                      min={0.1}
                      max={1.0}
                      step={0.01}
                      value={confidence}
                      onChange={setConfidence}
                      marks={{
                        0.1: '10%',
                        0.3: '30%',
                        0.5: '50%',
                        0.7: '70%',
                        0.9: '90%'
                      }}
                      tooltip={{
                        formatter: (value) => `${(value * 100).toFixed(0)}%`
                      }}
                    />
                    <Text type="secondary" style={{ fontSize: "12px" }}>
                      ค่าสูงขึ้น = ตรวจจับที่แม่นยำกว่าแต่อาจพลาดบางอย่าง | ค่าต่ำลง = ตรวจจับได้มากกว่าแต่อาจมีความผิดพลาด
                    </Text>
                  </Space>
                </Card>
                
                {/* Method Selection */}
                <Space>
                  <Button 
                    type={uploadMethod === "upload" ? "primary" : "default"}
                    onClick={() => setUploadMethod("upload")}
                    icon={<UploadOutlined />}
                  >
                    อัพโหลดไฟล์
                  </Button>
                  <Button 
                    type={uploadMethod === "url" ? "primary" : "default"}
                    onClick={() => setUploadMethod("url")}
                    icon={<LinkOutlined />}
                  >
                    URL รูปภาพ
                  </Button>
                </Space>

                <Divider />

                {uploadMethod === "upload" ? (
                  <Dragger
                    name="file"
                    multiple={false}
                    accept="image/*"
                    beforeUpload={handleFileUpload}
                    showUploadList={false}
                    disabled={loading}
                  >
                    <p className="ant-upload-drag-icon">
                      <UploadOutlined />
                    </p>
                    <p className="ant-upload-text">
                      คลิกหรือลากรูปภาพมาวางที่นี่
                    </p>
                    <p className="ant-upload-hint">
                      รองรับไฟล์รูปภาพทุกประเภท (JPG, PNG, GIF ฯลฯ)
                    </p>
                  </Dragger>
                ) : (
                  <Space.Compact style={{ width: "100%" }}>
                    <Input
                      placeholder="วาง URL ของรูปภาพที่นี่"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      disabled={loading}
                    />
                    <Button 
                      type="primary" 
                      icon={<SearchOutlined />}
                      onClick={handleUrlDetection}
                      loading={loading}
                      disabled={!imageUrl.trim()}
                    >
                      Detect
                    </Button>
                  </Space.Compact>
                )}

                {error && (
                  <Alert 
                    message="เกิดข้อผิดพลาด" 
                    description={error}
                    type="error" 
                    showIcon 
                    closable
                    onClose={() => setError("")}
                  />
                )}

                {loading && (
                  <div style={{ textAlign: "center", padding: "20px" }}>
                    <Spin size="large" />
                    <Paragraph style={{ marginTop: "10px" }}>
                      กำลังประมวลผล...
                    </Paragraph>
                  </div>
                )}
              </Space>
            </Card>
          </Col>

          {/* Result Section */}
          <Col xs={24} lg={12}>
            <Card 
              title="ผลการ Detection" 
              size="small"
              extra={result && (
                <Button size="small" onClick={handleReset}>
                  ล้างผลลัพธ์
                </Button>
              )}
            >
              {result ? (
                <Space direction="vertical" style={{ width: "100%" }}>
                  {/* Result Image */}
                  <div style={{ textAlign: "center" }}>
                    <Image
                      width="100%"
                      style={{ maxHeight: "400px", objectFit: "contain" }}
                      src={`http://localhost:8000/result/${result.result_image}`}
                      alt="Detection Result"
                      placeholder={
                        <div style={{ padding: "20px" }}>
                          <Spin />
                        </div>
                      }
                    />
                  </div>

                  {/* Detection Results */}
                  <div>
                    <Text strong>พบสายพันธุ์หมา:</Text>
                    <div style={{ marginTop: "8px" }}>
                      {result.detections.length > 0 ? (
                        result.detections.map((detection, index) => (
                          <Tag 
                            key={index} 
                            color="blue" 
                            style={{ marginBottom: "4px" }}
                          >
                            {detection} ({(result.confidence_scores[index] * 100).toFixed(1)}%)
                          </Tag>
                        ))
                      ) : (
                        <Text type="secondary">ไม่พบการตรวจจับ</Text>
                      )}
                    </div>
                  </div>

                  {/* File Info */}
                  <div>
                    <Text type="secondary" style={{ fontSize: "12px" }}>
                      ไฟล์: {result.filename}
                    </Text>
                  </div>
                </Space>
              ) : (
                <div style={{ 
                  textAlign: "center", 
                  padding: "40px 20px",
                  color: "#999"
                }}>
                  <PictureOutlined style={{ fontSize: "48px", marginBottom: "16px" }} />
                  <Paragraph>
                    อัพโหลดรูปภาพหรือใส่ URL เพื่อเริ่ม Detection
                  </Paragraph>
                </div>
              )}
            </Card>
          </Col>
        </Row>
        
        {/* Info Card */}
        <Card 
          style={{ marginTop: "24px" }}
          size="small"
        >
          <Title level={4}>เกี่ยวกับระบบ</Title>
          <Paragraph>
            ระบบนี้ใช้ YOLO (You Only Look Once) model ในการตรวจจับสายพันธุ์หมา 
            สามารถระบุได้ 3 สายพันธุ์: <Tag color="green">French Bulldog</Tag>, 
            <Tag color="blue">German Shepherd</Tag>, และ <Tag color="orange">Golden Retriever</Tag>
          </Paragraph>
          <Paragraph>
            <Text strong>Confidence Threshold:</Text> ค่าความมั่นใจขั้นต่ำสำหรับการตรวจจับ 
            ค่าที่สูงขึ้น (เช่น 90%) จะให้ผลลัพธ์ที่แม่นยำกว่าแต่อาจพลาดการตรวจจับบางอย่าง 
            ค่าที่ต่ำลง (เช่น 30%) จะตรวจจับได้มากกว่าแต่อาจมีข้อผิดพลาดเพิ่มขึ้น
          </Paragraph>
        </Card>
      </div>
    </>
  );
}

