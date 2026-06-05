import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, AlertCircle, Loader } from "lucide-react";
import { fetchEvaluationFiles, deleteEvaluationFile } from "../api";
import FilesTable from "./FilesTable";

function FilesView() {
  const navigate = useNavigate();

  // 筛选状态
  const [filename, setFilename] = useState("");
  const [owner, setOwner] = useState("");
  const [fileSuffix, setFileSuffix] = useState("");
  const [evalType, setEvalType] = useState("");

  // 分页与数据状态
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [files, setFiles] = useState([]); // 用于保存后端的文件列表数据
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  // 请求生命周期状态
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 防抖筛选状态
  const [debouncedFilters, setDebouncedFilters] = useState({
    filename: "",
    owner: "",
    fileSuffix: "",
    evalType: ""
  });

  // 监听输入状态进行防抖处理，当用户输入停止后的500ms，才进行数据的重新筛选
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilters({ filename, owner, fileSuffix, evalType });
      setPage(1); // 筛选条件改变时重置为第一页
    }, 500);

    return () => clearTimeout(handler);
  }, [filename, owner, fileSuffix, evalType]);

  // 请求后端数据
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchEvaluationFiles({
      filename: debouncedFilters.filename,
      file_suffix: debouncedFilters.fileSuffix,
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
  }, [debouncedFilters, page, limit, refreshKey]);

  // 文件大小格式化
  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleDelete = async (fileId, filename) => {
    if (window.confirm(`确定要删除文件 "${filename}" 吗？`)) {
      try {
        const response = await deleteEvaluationFile(fileId);
        if (response.status === "success") {
          alert(`文件 "${filename}" 删除成功`);
          setRefreshKey((prev) => prev + 1);
        } else {
          alert(response.message || "删除失败");
        }
      } catch (err) {
        alert(`删除失败: ${err.message}`);
      }
    }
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
              value={fileSuffix}
              onChange={(e) => setFileSuffix(e.target.value)}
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
              <option value="system">Model</option>
            </select>
          </div>
        </div>
      </section>

      {/* 下部数据展示区域 */}
      <section aria-label="文件列表" style={{ width: "100%" }}>
        {error && (
          <div className="neobrutal-card">
            <div className="empty-state" style={{ color: "red" }}>
              <AlertCircle size={40} />
              <h2>加载出错</h2>
              <p>{error}</p>
            </div>
          </div>
        )}

        {!error && loading && (
          <div className="neobrutal-card">
            <div className="empty-state">
              <Loader className="animate-spin" size={40} style={{ animation: "spin 1s linear infinite" }} />
              <h2>正在加载数据</h2>
              <p>请稍候...</p>
            </div>
          </div>
        )}

        {!error && !loading && files.length === 0 && (
          <div className="neobrutal-card">
            <div className="empty-state">
              <AlertCircle size={40} />
              <h2>暂无数据</h2>
              <p>未找到符合条件的文件记录</p>
            </div>
          </div>
        )}

        {!error && !loading && files.length > 0 && (
          <>
            <FilesTable
              files={files}
              onPreview={(id) => navigate(`/files/preview/${id}`)}
              onDelete={handleDelete}
              formatSize={formatSize}
            />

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