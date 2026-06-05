import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Upload, X, FileText, AlertCircle, Loader } from "lucide-react";
import { uploadEvaluationFile } from "../api";

function UploadFiles() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Form states
  const [file, setFile] = useState(null);
  const [filename, setFilename] = useState("");
  const [fileSuffix, setFileSuffix] = useState("");
  const [evalType, setEvalType] = useState("RAG");

  // Interaction & request states
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  // Helper: Format file size
  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Suffix extraction and file selection handler
  const handleFileChange = (selectedFile) => {
    if (!selectedFile) return;

    const suffix = selectedFile.name.split(".").pop().toLowerCase();
    if (!["csv", "xlsx", "xls"].includes(suffix)) {
      setError("目前仅支持 .csv, .xlsx, .xls 格式的文件");
      return;
    }

    setFile(selectedFile);
    setFilename(selectedFile.name);
    setFileSuffix(suffix);
    setError(null);
  };

  // Drag and drop events
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Click on dropzone
  const handleZoneClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Remove selected file
  const handleRemoveFile = (e) => {
    e.stopPropagation(); // prevent triggering input click
    setFile(null);
    setFilename("");
    setFileSuffix("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Reset all states
  const handleReset = () => {
    setFile(null);
    setFilename("");
    setFileSuffix("");
    setEvalType("RAG");
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Confirm upload
  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("请先选择或拖入需要上传的文件");
      return;
    }
    if (!filename.trim()) {
      setError("文件名不能为空");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      await uploadEvaluationFile(file, filename, fileSuffix, evalType);
      alert("文件上传并保存成功！");
      navigate("/");
    } catch (err) {
      setError(err.message || "上传接口调用失败，请重试");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-container">
      {/* 返回列表按钮 */}
      <button
        onClick={() => navigate("/")}
        className="pagination-btn"
        disabled={uploading}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "24px"
        }}
      >
        <ArrowLeft size={16} /> 返回列表
      </button>

      <div className="neobrutal-card" style={{ padding: "40px" }}>
        <h2 style={{ fontSize: "28px", marginBottom: "24px", fontWeight: "800" }}>文件上传</h2>

        {/* 错误提示栏 */}
        {error && (
          <div className="upload-error-msg">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleConfirm}>
          {/* 表单输入字段行 */}
          <div className="upload-form-row">
            <div className="filter-item">
              <label htmlFor="upload-filename">文件名</label>
              <input
                id="upload-filename"
                type="text"
                className="neobrutal-input"
                placeholder={file ? "请输入文件名" : "未选择文件"}
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                disabled={uploading || !file}
              />
            </div>

            <div className="filter-item">
              <label htmlFor="upload-filetype">文件类型 (前端自动识别)</label>
              <input
                id="upload-filetype"
                type="text"
                className="neobrutal-input"
                style={{ backgroundColor: "#f0f0f0", cursor: "not-allowed" }}
                value={fileSuffix ? `.${fileSuffix.toUpperCase()}` : "未选择文件"}
                readOnly
                disabled
              />
            </div>

            <div className="filter-item">
              <label htmlFor="upload-evaltype">评测类型</label>
              <select
                id="upload-evaltype"
                className="neobrutal-input"
                value={evalType}
                onChange={(e) => setEvalType(e.target.value)}
                disabled={uploading}
              >
                <option value="RAG">RAG</option>
                <option value="system">Model (系统评估)</option>
              </select>
            </div>
          </div>

          {/* 隐藏的文件选择 Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => handleFileChange(e.target.files[0])}
            style={{ display: "none" }}
          />

          {/* 拖拽上传区域 */}
          {!file ? (
            <div
              className={`upload-dragzone ${isDragging ? "dragging" : ""}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleZoneClick}
            >
              <Upload aria-hidden="true" />
              <p>选择文件 (支持拖动文件上传)</p>
              <span>仅支持上传 .csv, .xlsx, .xls 文件格式</span>
            </div>
          ) : (
            <div className="uploaded-file-card">
              <div className="file-info-left">
                <FileText size={36} />
                <div>
                  <div className="file-name-text">{file.name}</div>
                  <div className="file-size-text">{formatSize(file.size)}</div>
                </div>
              </div>
              <button
                type="button"
                className="remove-file-btn"
                onClick={handleRemoveFile}
                disabled={uploading}
                title="移除文件"
              >
                <X size={24} />
              </button>
            </div>
          )}

          {/* 操作按钮组 */}
          <div className="upload-actions">
            <button
              type="submit"
              className="pagination-btn btn-confirm"
              disabled={uploading || !file}
            >
              {uploading ? (
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Loader className="animate-spin" size={16} style={{ animation: "spin 1s linear infinite" }} />
                  上传中...
                </span>
              ) : (
                "确认"
              )}
            </button>
            <button
              type="button"
              className="pagination-btn btn-reset"
              onClick={handleReset}
              disabled={uploading}
            >
              重置
            </button>
            <button
              type="button"
              className="pagination-btn btn-cancel"
              onClick={() => navigate("/")}
              disabled={uploading}
            >
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UploadFiles;
