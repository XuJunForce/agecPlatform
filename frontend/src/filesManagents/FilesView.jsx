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