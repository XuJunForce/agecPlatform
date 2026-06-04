import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

function FilePreview() {
  const navigate = useNavigate();
  const { id } = useParams();

  return (
    <div className="neobrutal-card" style={{ padding: "40px", margin: "20px" }}>
      <button 
        onClick={() => navigate("/")}
        className="pagination-btn"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "20px"
        }}
      >
        <ArrowLeft size={16} /> 返回列表
      </button>
      <h2 style={{ fontSize: "28px", marginBottom: "16px", fontWeight: "800" }}>文件预览</h2>
      <p style={{ color: "var(--muted)", marginBottom: "10px" }}>正在预览的文件 ID: <strong style={{ color: "var(--ink)" }}>{id}</strong></p>
      <p style={{ color: "var(--muted)" }}>文件预览页面正在建设中...</p>
    </div>
  );
}

export default FilePreview;
