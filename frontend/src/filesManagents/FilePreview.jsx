import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Download, FileSpreadsheet, Loader, AlertCircle } from "lucide-react";
import { getDownloadUrl, getTablesData } from "../api";

function FilePreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fileInfo, setFileInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [colWidths, setColWidths] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getTablesData({ id })
      .then((data) => {
        if (!active) return;
        setFileInfo(data);

        // 初始化列宽
        const initialWidths = {};
        if (data.headers) {
          data.headers.forEach((h, i) => {
            if (i === 0) initialWidths[i] = 80;   // 序号
            else if (h.includes("评分")) initialWidths[i] = 100; // 评分
            else initialWidths[i] = 220; // 默认大文本列宽度
          });
        }
        setColWidths(initialWidths);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error("加载文件预览失败:", err);
        setError(err.message || "获取文件预览数据失败");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  // 鼠标按下开始拖拽调整列宽
  const handleMouseDown = (e, index) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = colWidths[index] || 220;

    const handleMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      setColWidths((prev) => ({
        ...prev,
        [index]: Math.max(80, startWidth + deltaX) // 限制最小宽度为 80px
      }));
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  // 文件大小格式化方法
  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  if (loading) {
    return (
      <div className="neobrutal-card" style={{ padding: "40px", margin: "20px", textAlign: "center" }}>
        <Loader className="animate-spin" size={40} style={{ animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
        <h2 style={{ fontSize: "20px", fontWeight: "800" }}>正在加载预览数据...</h2>
      </div>
    );
  }

  if (error || !fileInfo) {
    return (
      <div className="neobrutal-card" style={{ padding: "40px", margin: "20px", textAlign: "center", color: "red" }}>
        <AlertCircle size={40} style={{ margin: "0 auto 16px" }} />
        <h2 style={{ fontSize: "20px", fontWeight: "800" }}>加载出错</h2>
        <p>{error || "未找到文件信息"}</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%", padding: "10px 0" }}>
      {/* 返回按钮 */}
      <div>
        <button
          onClick={() => navigate("/")}
          className="pagination-btn"
          style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
        >
          <ArrowLeft size={16} /> 返回列表
        </button>
      </div>

      {/* 元数据卡片 */}
      <div className="neobrutal-card" style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "center", justifyContent: "space-between" }}>
        {/* 左侧：文件名与图标 */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "var(--accent-soft)", padding: "10px", borderRadius: "10px", border: "3px solid var(--ink)", display: "flex", alignItems: "center" }}>
            <FileSpreadsheet size={24} />
          </div>
          <div>
            <span style={{ fontSize: "11px", color: "var(--muted)", fontWeight: "800", textTransform: "uppercase" }}>文件名称</span>
            <h2 style={{ fontSize: "18px", fontWeight: "800", margin: "2px 0 0", wordBreak: "break-all" }}>{fileInfo.filename}</h2>
          </div>
        </div>

        {/* 右侧：水平排列的元信息与下载按钮 */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "20px" }}>
          <div style={{ borderLeft: "3px solid var(--ink)", paddingLeft: "16px", display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "800" }}>文件类型：</span>
            <span style={{ fontWeight: "700" }}>{fileInfo.file_suffix?.toUpperCase() || "-"}</span>
          </div>
          <div style={{ borderLeft: "3px solid var(--ink)", paddingLeft: "16px", display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "800" }}>所有者：</span>
            <span style={{ fontWeight: "700" }}>{fileInfo.owner || "-"}</span>
          </div>
          <div style={{ borderLeft: "3px solid var(--ink)", paddingLeft: "16px", display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "800" }}>文件大小：</span>
            <span style={{ fontWeight: "700" }}>{formatSize(fileInfo.file_size)}</span>
          </div>
          <div style={{ borderLeft: "3px solid var(--ink)", paddingLeft: "16px", display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "800" }}>评测类型：</span>
            <span style={{ fontWeight: "700" }}>{fileInfo.eva_type || "-"}</span>
          </div>
          <div style={{ borderLeft: "3px solid var(--ink)", paddingLeft: "16px" }}>
            <a
              href={getDownloadUrl(fileInfo.id)}
              className="pagination-btn"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: "8px", height: "38px", padding: "0 16px" }}
            >
              <Download size={16} /> 下载文件
            </a>
          </div>
        </div>
      </div>

      {/* 预览提示信息 */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--muted)", fontSize: "12px", fontWeight: "700" }}>
        <AlertCircle size={14} />
        <span>当前为文件预览模式，仅展示前 20 行数据。如需查看完整文件内容，请点击上方“下载文件”按钮。</span>
      </div>

      {/* 预览表格区域 */}
      <div
        className="neobrutal-table-container"
        style={{
          overflowX: "auto",
          overflowY: "auto",
          flex: 1,
          minHeight: 0,
          maxHeight: "calc(100vh - 280px)",
          borderBottom: "3px solid var(--ink)"
        }}
      >
        <table className="neobrutal-table" style={{ tableLayout: "fixed", width: "max-content", minWidth: "100%" }}>
          <thead>
            <tr>
              {(fileInfo.headers || []).map((header, index) => (
                <th
                  key={index}
                  style={{
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                    background: "#f4f5f2",
                    width: colWidths[index] ? `${colWidths[index]}px` : "220px",
                    minWidth: "80px",
                    userSelect: "none"
                  }}
                >
                  <div style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", paddingRight: "10px" }}>
                    {header}
                  </div>
                  {/* 拖拽调整宽度的句柄 */}
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: 0,
                      bottom: 0,
                      width: "6px",
                      cursor: "col-resize",
                      background: "transparent",
                      transition: "background-color 0.2s",
                      zIndex: 11
                    }}
                    onMouseDown={(e) => handleMouseDown(e, index)}
                    onMouseEnter={(e) => { e.target.style.backgroundColor = "rgba(0,0,0,0.15)"; }}
                    onMouseLeave={(e) => { e.target.style.backgroundColor = "transparent"; }}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(fileInfo.rows || []).map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    style={{
                      wordBreak: "break-all",
                      whiteSpace: "normal",
                      width: colWidths[cellIndex] ? `${colWidths[cellIndex]}px` : "220px"
                    }}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default FilePreview;
