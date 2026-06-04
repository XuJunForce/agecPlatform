# 文件管理模块前端实现计划 (File Management Frontend Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现评测文件管理的主列表页面（包括 NeoBrutalism 风格表格、多条件筛选、分页器）以及文件上传和文件预览的路由及占位页面。

**Architecture:** 前端集成新路由。`FilesView.jsx` 负责管理筛选状态与分页状态，防抖后调用 `api.js` 中新增的 API 函数向后端发起请求，获取并渲染数据。使用 Vanilla CSS 实现新粗野主义风格的表格、卡片和分页按钮。

**Tech Stack:** React, React Router v7, Lucide React, Vanilla CSS

---

### Task 1: 创建上传与预览占位组件

**Files:**
- Create: `frontend/src/filesManagents/UploadFiles.jsx`
- Create: `frontend/src/filesManagents/FilePreview.jsx`

- [ ] **Step 1: 写入文件上传占位组件 `UploadFiles.jsx` 的完整代码**
  
  在 [UploadFiles.jsx](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/filesManagents/UploadFiles.jsx) 中写入以下占位代码：
  ```javascript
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
  ```

- [ ] **Step 2: 创建并写入文件预览占位组件 `FilePreview.jsx`**
  
  新建并写入 [FilePreview.jsx](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/filesManagents/FilePreview.jsx)：
  ```javascript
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
  ```

- [ ] **Step 3: 提交更改**
  
  运行提交命令：
  ```bash
  git add frontend/src/filesManagents/UploadFiles.jsx frontend/src/filesManagents/FilePreview.jsx
  git commit -m "feat: create upload and preview placeholder components"
  ```

---

### Task 2: 注册前端路由

**Files:**
- Modify: `frontend/src/App.jsx:1-135`

- [ ] **Step 1: 修改 `App.jsx` 注册新路由**
  
  在 [App.jsx](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/App.jsx) 中导入新组件，并更新 `<Routes>` 部分：
  
  ```diff
  @@ -10,3 +10,4 @@
   import { API_BASE_URL, apiEndpoints } from "./api.js";
   import FilesView from "./filesManagents/FilesView.jsx";
  +import UploadFiles from "./filesManagents/UploadFiles.jsx";
  +import FilePreview from "./filesManagents/FilePreview.jsx";
   import PromptsView from "./promptManagements/PromptsView.jsx";
  
  @@ -126,2 +127,4 @@
               })}
  +            <Route path="/upload" element={<UploadFiles />} />
  +            <Route path="/files/preview/:id" element={<FilePreview />} />
             </Routes>
  ```

- [ ] **Step 2: 提交路由注册更改**
  
  运行提交命令：
  ```bash
  git add frontend/src/App.jsx
  git commit -m "feat: configure routes for upload and preview in App.jsx"
  ```

---

### Task 3: 后端接口调用封装

**Files:**
- Modify: `frontend/src/api.js:1-32`

- [ ] **Step 1: 修改 `api.js` 新增列表请求与下载 URL 生成**
  
  在 [api.js](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/api.js) 文件末尾添加：
  ```javascript
  export async function fetchEvaluationFiles(filters = {}) {
    const query = new URLSearchParams();
    if (filters.filename) query.append("filename", filters.filename);
    if (filters.file_type) query.append("file_type", filters.file_type);
    if (filters.owner) query.append("owner", filters.owner);
    if (filters.eval_type) query.append("eval_type", filters.eval_type);
    if (filters.page) query.append("page", filters.page);
    if (filters.limit) query.append("limit", filters.limit);

    // 拼装请求路径
    const path = `/evaluation-files?${query.toString()}`;
    
    // 使用已有的 requestJson 方法请求
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.statusText}`);
    }

    return response.json();
  }

  export function getDownloadUrl(id) {
    return `${apiEndpoints.evaluationFiles}/${id}/download`;
  }
  ```

- [ ] **Step 2: 提交接口封装更改**
  
  运行提交命令：
  ```bash
  git add frontend/src/api.js
  git commit -m "feat: add api helpers for fetching evaluation files and getting download url"
  ```

---

### Task 4: 添加 NeoBrutalism 样式定义

**Files:**
- Modify: `frontend/src/styles.css:400-451` (追加至文件末尾)

- [ ] **Step 1: 修改 `styles.css` 追加新样式**
  
  在 [styles.css](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/styles.css) 底部追加样式：
  ```css
  /* NeoBrutalism File Management Styles */
  .files-workspace {
    display: flex;
    flex-direction: column;
    gap: 24px;
    width: 100%;
  }

  .files-top-section {
    display: grid;
    grid-template-columns: 240px 1fr;
    gap: 24px;
  }

  .neobrutal-card {
    background: var(--panel);
    border: 3px solid var(--ink);
    border-radius: 16px;
    box-shadow: 6px 6px 0px var(--ink);
    padding: 20px;
  }

  .upload-card-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    text-align: center;
    height: 100%;
    background: var(--accent-soft);
    transition: transform 0.1s, box-shadow 0.1s;
    user-select: none;
  }

  .upload-card-btn:active {
    transform: translate(3px, 3px);
    box-shadow: 3px 3px 0px var(--ink);
  }

  .upload-card-btn svg {
    width: 48px;
    height: 48px;
    color: var(--ink);
    stroke-width: 2.5;
  }

  .upload-card-btn h3 {
    margin: 12px 0 0 0;
    font-size: 20px;
    font-weight: 800;
  }

  .filters-container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .filter-item {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .filter-item label {
    font-weight: 800;
    font-size: 14px;
  }

  .neobrutal-input {
    border: 3px solid var(--ink);
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 15px;
    font-weight: 700;
    background: #ffffff;
    outline: none;
    width: 100%;
  }

  .neobrutal-input:focus {
    border-color: var(--accent);
  }

  .files-table-container {
    margin-top: 10px;
    overflow-x: auto;
  }

  .neobrutal-table {
    width: 100%;
    border-collapse: collapse;
    border: 3px solid var(--ink);
    border-radius: 12px;
    overflow: hidden;
    background: #ffffff;
  }

  .neobrutal-table th,
  .neobrutal-table td {
    border: 2px solid var(--ink);
    padding: 14px 16px;
    text-align: left;
    font-weight: 700;
  }

  .neobrutal-table th {
    background: #f4f5f2;
    font-weight: 800;
  }

  .neobrutal-table tbody tr:hover {
    background: rgba(25, 140, 140, 0.05);
  }

  .action-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    border: 3px solid var(--ink);
    border-radius: 8px;
    cursor: pointer;
    background: #ffffff;
    box-shadow: 2px 2px 0px var(--ink);
    transition: transform 0.1s, box-shadow 0.1s;
  }

  .action-btn:hover {
    background: var(--accent-soft);
  }

  .action-btn:active {
    transform: translate(1px, 1px);
    box-shadow: 1px 1px 0px var(--ink);
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
    margin-top: 24px;
  }

  .pagination-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 38px;
    height: 38px;
    padding: 0 12px;
    border: 3px solid var(--ink);
    border-radius: 8px;
    font-weight: 800;
    font-size: 15px;
    cursor: pointer;
    background: #ffffff;
    box-shadow: 2px 2px 0px var(--ink);
    transition: transform 0.1s, box-shadow 0.1s;
    text-decoration: none;
    color: var(--ink);
  }

  .pagination-btn:active {
    transform: translate(1px, 1px);
    box-shadow: 1px 1px 0px var(--ink);
  }

  .pagination-btn.active {
    background: var(--accent-soft);
    color: #0b5f5f;
  }

  .pagination-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    box-shadow: none;
    transform: none;
  }
  ```

- [ ] **Step 2: 提交样式修改**
  
  运行提交命令：
  ```bash
  git add frontend/src/styles.css
  git commit -m "style: add neobrutalism styles for file list page, filters, table, and pagination"
  ```

---

### Task 5: 重构文件管理主页面

**Files:**
- Modify: `frontend/src/filesManagents/FilesView.jsx:1-25`

- [ ] **Step 1: 写入 `FilesView.jsx` 的完整重构代码**
  
  在 [FilesView.jsx](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/filesManagents/FilesView.jsx) 中写入以下代码：
  ```javascript
  import React, { useState, useEffect } from "react";
  import { useNavigate } from "react-router-dom";
  import { Upload, Eye, Download, AlertCircle, Loader } from "lucide-react";
  import { fetchEvaluationFiles, getDownloadUrl } from "../api";

  function FilesView() {
    const navigate = useNavigate();

    // 筛选状态
    const [filename, setFilename] = useState("");
    const [owner, setOwner] = useState("");
    const [fileType, setFileType] = useState("");
    const [evalType, setEvalType] = useState("");

    // 分页与数据状态
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [files, setFiles] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    // 请求生命周期状态
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 防抖筛选状态
    const [debouncedFilters, setDebouncedFilters] = useState({
      filename: "",
      owner: "",
      fileType: "",
      evalType: ""
    });

    // 监听输入状态进行防抖处理
    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedFilters({ filename, owner, fileType, evalType });
        setPage(1); // 筛选条件改变时重置为第一页
      }, 400);

      return () => clearTimeout(handler);
    }, [filename, owner, fileType, evalType]);

    // 请求后端数据
    useEffect(() => {
      let isMounted = true;
      setLoading(true);

      fetchEvaluationFiles({
        filename: debouncedFilters.filename,
        file_type: debouncedFilters.fileType,
        owner: debouncedFilters.owner,
        eval_type: debouncedFilters.evalType,
        page,
        limit
      })
        .then((data) => {
          if (isMounted) {
            setFiles(data.items || []);
            setTotalPages(data.total_pages || 1);
            setTotal(data.total || 0);
            setError(null);
          }
        })
        .catch((err) => {
          if (isMounted) {
            setError(err.message || "拉取数据失败");
          }
        })
        .finally(() => {
          if (isMounted) {
            setLoading(false);
          }
        });

      return () => {
        isMounted = false;
      };
    }, [debouncedFilters, page, limit]);

    // 文件大小格式化
    const formatSize = (bytes) => {
      if (!bytes) return "0 B";
      const k = 1024;
      const sizes = ["B", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    return (
      <div className="files-workspace">
        {/* 上部区域 */}
        <section className="files-top-section" aria-label="文件上传与筛选">
          {/* 左侧上传按钮 */}
          <div 
            className="neobrutal-card upload-card-btn" 
            onClick={() => navigate("/upload")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && navigate("/upload")}
          >
            <Upload aria-hidden="true" />
            <h3>文件上传</h3>
          </div>

          {/* 右侧筛选表单 */}
          <div className="neobrutal-card filters-container">
            <div className="filter-item">
              <label htmlFor="filter-filename">文件名称</label>
              <input
                id="filter-filename"
                type="text"
                className="neobrutal-input"
                placeholder="搜索文件名..."
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
              />
            </div>

            <div className="filter-item">
              <label htmlFor="filter-owner">文件所有者</label>
              <input
                id="filter-owner"
                type="text"
                className="neobrutal-input"
                placeholder="搜索文件所有者..."
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
              />
            </div>

            <div className="filter-item">
              <label htmlFor="filter-file-type">文件类型</label>
              <select
                id="filter-file-type"
                className="neobrutal-input"
                value={fileType}
                onChange={(e) => setFileType(e.target.value)}
              >
                <option value="">全部</option>
                <option value="csv">csv</option>
                <option value="xlsx">xlsx</option>
              </select>
            </div>

            <div className="filter-item">
              <label htmlFor="filter-eval-type">评测类型</label>
              <select
                id="filter-eval-type"
                className="neobrutal-input"
                value={evalType}
                onChange={(e) => setEvalType(e.target.value)}
              >
                <option value="">全部</option>
                <option value="RAG">RAG</option>
                <option value="Model">Model</option>
              </select>
            </div>
          </div>
        </section>

        {/* 下部数据展示区域 */}
        <section className="neobrutal-card" aria-label="文件列表">
          {error && (
            <div className="empty-state" style={{ color: "red" }}>
              <AlertCircle size={40} />
              <h2>加载出错</h2>
              <p>{error}</p>
            </div>
          )}

          {!error && loading && (
            <div className="empty-state">
              <Loader className="animate-spin" size={40} style={{ animation: "spin 1s linear infinite" }} />
              <h2>正在加载数据</h2>
              <p>请稍候...</p>
            </div>
          )}

          {!error && !loading && files.length === 0 && (
            <div className="empty-state">
              <AlertCircle size={40} />
              <h2>暂无数据</h2>
              <p>未找到符合条件的文件记录</p>
            </div>
          )}

          {!error && !loading && files.length > 0 && (
            <>
              <div className="files-table-container">
                <table className="neobrutal-table">
                  <thead>
                    <tr>
                      <th>文件名</th>
                      <th>文件类型</th>
                      <th>文件所有者</th>
                      <th>文件大小</th>
                      <th>评测类型</th>
                      <th>行数</th>
                      <th style={{ width: "80px", textAlign: "center" }}>预览</th>
                      <th style={{ width: "80px", textAlign: "center" }}>下载</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map((file) => (
                      <tr key={file.id}>
                        <td>{file.filename}</td>
                        <td>{file.file_type}</td>
                        <td>{file.owner}</td>
                        <td>{formatSize(file.file_size)}</td>
                        <td>{file.eval_type}</td>
                        <td>{file.row_count}</td>
                        <td style={{ textAlign: "center" }}>
                          <button
                            className="action-btn"
                            title="预览"
                            onClick={() => navigate(`/files/preview/${file.id}`)}
                            aria-label={`预览文件 ${file.filename}`}
                          >
                            <Eye size={18} />
                          </button>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <a
                            href={getDownloadUrl(file.id)}
                            className="action-btn"
                            title="下载"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`下载文件 ${file.filename}`}
                          >
                            <Download size={18} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 分页控制 */}
              {totalPages > 1 && (
                <div className="pagination-container">
                  <button
                    className="pagination-btn"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    aria-label="上一页"
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      className={`pagination-btn ${p === page ? "active" : ""}`}
                      onClick={() => setPage(p)}
                      aria-label={`第 ${p} 页`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    className="pagination-btn"
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                    aria-label="下一页"
                  >
                    &gt;
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    );
  }

  export default FilesView;
  ```

- [ ] **Step 2: 提交文件视图重构**
  
  运行提交命令：
  ```bash
  git add frontend/src/filesManagents/FilesView.jsx
  git commit -m "feat: fully implement FilesView with filters, paginated table, routing navigation and api hooks"
  ```
