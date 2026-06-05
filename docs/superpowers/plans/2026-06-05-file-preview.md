# File Preview Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a dynamic file preview page that renders file metadata and dynamic headers/rows from a mock data structure, with a back button and a download option.

**Architecture:** Use React state (`fileInfo`, `loading`, `error`) and `useEffect` to fetch by file ID parameter. Render metadata using grid layout, and map over `headers` and `rows` arrays to dynamically construct the CSV/Excel preview table.

**Tech Stack:** React 19, Lucide React (icons), React Router DOM (useParams, useNavigate).

---

### Task 1: Component Shell & State Management

**Files:**
- Modify: `frontend/src/filesManagents/FilePreview.jsx`

- [ ] **Step 1: Implement Component Imports & Shell**
  Create the core imports, route parameter resolution, navigation setup, and define the local state variables.

  ```javascript
  import React, { useState, useEffect } from "react";
  import { useNavigate, useParams } from "react-router-dom";
  import { ArrowLeft, Download, FileSpreadsheet, Loader, AlertCircle } from "lucide-react";
  import { getDownloadUrl } from "../api";
  ```

- [ ] **Step 2: Define Mock Data & Fetching logic**
  Implement the `useEffect` hook that sets the mock data after a 500ms timeout to simulate an API request.

  ```javascript
  const { id } = useParams();
  const navigate = useNavigate();
  const [fileInfo, setFileInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    // Simulate backend api response delay
    const timer = setTimeout(() => {
      const mockFileData = {
        id: id,
        filename: "rag_eval_enterprise_kb.csv",
        file_suffix: "csv",
        file_size: 145820,
        owner: "xujunfeng",
        eva_type: "RAG",
        headers: ["序号", "评测问题 (Query)", "参考答案 (Ground Truth)", "模型输出 (Output)", "评分 (Score)", "复核结果"],
        rows: [
          ["1", "企业年假政策是什么？", "员工满一年享5天年假...", "年假政策如下：满1年5天...", "0.95", "已通过"],
          ["2", "如何申请差旅报销？", "在OA系统差旅模块填写申请单...", "你可以直接联系行政人员报销...", "0.40", "待复核"],
          ["3", "如何修改RAG系统的检索参数？", "修改 config.yaml 中的 top_k 值...", "修改配置文件里的检索数...", "0.88", "已通过"]
        ]
      };
      setFileInfo(mockFileData);
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [id]);
  ```

- [ ] **Step 3: Commit Component Shell**
  ```bash
  git add frontend/src/filesManagents/FilePreview.jsx
  git commit -m "feat(preview): skeleton and fetching state setup"
  ```

---

### Task 2: Build Loader & Error Layouts

**Files:**
- Modify: `frontend/src/filesManagents/FilePreview.jsx`

- [ ] **Step 1: Implement Loader Layout**
  Under loading state, render a card containing a spinning Loader icon and message.
  
  ```javascript
  if (loading) {
    return (
      <div className="neobrutal-card" style={{ padding: "40px", margin: "20px", textAlign: "center" }}>
        <Loader className="animate-spin" size={40} style={{ animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
        <h2>正在加载预览数据...</h2>
      </div>
    );
  }
  ```

- [ ] **Step 2: Implement Error Layout**
  Under error state, render a card containing an AlertCircle icon and the error string.

  ```javascript
  if (error || !fileInfo) {
    return (
      <div className="neobrutal-card" style={{ padding: "40px", margin: "20px", textAlign: "center", color: "red" }}>
        <AlertCircle size={40} style={{ margin: "0 auto 16px" }} />
        <h2>加载出错</h2>
        <p>{error || "未找到文件信息"}</p>
      </div>
    );
  }
  ```

- [ ] **Step 3: Commit Layout Templates**
  ```bash
  git commit -am "feat(preview): add loader and error views"
  ```

---

### Task 3: Render Metadata Panel and Table

**Files:**
- Modify: `frontend/src/filesManagents/FilePreview.jsx`

- [ ] **Step 1: Write Core Render Structure**
  Render the metadata card (filename, type, size, owner, download link) and the preview table dynamically utilizing headers and rows from `fileInfo`.

  ```javascript
  // Size formatter helper
  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%" }}>
      {/* Back Button */}
      <div>
        <button
          onClick={() => navigate("/")}
          className="pagination-btn"
          style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
        >
          <ArrowLeft size={16} /> 返回列表
        </button>
      </div>

      {/* Metadata Card */}
      <div className="neobrutal-card" style={{ display: "grid", gridTemplateColumns: "2.5fr 1fr 1fr auto", gap: "24px", alignItems: "center" }}>
        {/* Name */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "var(--accent-soft)", padding: "12px", borderRadius: "12px", border: "3px solid var(--ink)" }}>
            <FileSpreadsheet size={32} />
          </div>
          <div>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "800", textTransform: "uppercase" }}>文件名称</span>
            <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "4px 0 0" }}>{fileInfo.filename}</h2>
          </div>
        </div>

        {/* Column 2 */}
        <div style={{ borderLeft: "3px solid var(--ink)", paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "800" }}>文件类型</span>
            <div style={{ fontWeight: "700", marginTop: "2px" }}>{fileInfo.file_suffix.toUpperCase()}</div>
          </div>
          <div>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "800" }}>所有者</span>
            <div style={{ fontWeight: "700", marginTop: "2px" }}>{fileInfo.owner}</div>
          </div>
        </div>

        {/* Column 3 */}
        <div style={{ borderLeft: "3px solid var(--ink)", paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "800" }}>文件大小</span>
            <div style={{ fontWeight: "700", marginTop: "2px" }}>{formatSize(fileInfo.file_size)}</div>
          </div>
          <div>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "800" }}>评测类型</span>
            <div style={{ fontWeight: "700", marginTop: "2px" }}>{fileInfo.eva_type}</div>
          </div>
        </div>

        {/* Action Column */}
        <div>
          <a
            href={getDownloadUrl(fileInfo.id)}
            className="pagination-btn"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: "8px", height: "48px" }}
          >
            <Download size={18} /> 下载文件
          </a>
        </div>
      </div>

      {/* Preview Table Container */}
      <div className="neobrutal-table-container" style={{ overflowX: "auto", maxWidth: "100%" }}>
        <table className="neobrutal-table">
          <thead>
            <tr>
              {fileInfo.headers.map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fileInfo.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
  ```

- [ ] **Step 2: Commit Completed Component**
  ```bash
  git commit -am "feat(preview): render metadata panel and dynamically generated table"
  ```
