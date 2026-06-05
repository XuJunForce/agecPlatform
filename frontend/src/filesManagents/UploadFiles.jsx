import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

function UploadFiles() {
    const navigate = useNavigate();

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
            <h2 style={{ fontSize: "28px", marginBottom: "16px", fontWeight: "800" }}>文件上传</h2>
            <p style={{ color: "var(--muted)" }}>文件上传页面正在建设中...</p>
        </div>
    );
}

export default UploadFiles;
