import React from "react";
import { Eye, Download, Trash2 } from "lucide-react";
import { getDownloadUrl } from "../api";

function FilesTable({ files, onPreview, onDelete, formatSize }) {
  return (
    <div className="neobrutal-table-container">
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
            <th style={{ width: "80px", textAlign: "center" }}>删除</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file.id}>
              <td>{file.filename}</td>
              <td>{file.file_suffix}</td>
              <td>{file.owner}</td>
              <td>{formatSize(file.file_size)}</td>
              <td>{file.eva_type}</td>
              <td>{file.row_num}</td>
              <td style={{ textAlign: "center" }}>
                <button
                  className="action-btn"
                  title="预览"
                  onClick={() => onPreview(file.id)}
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
              <td style={{ textAlign: "center" }}>
                <button
                  className="action-btn delete-btn"
                  title="删除"
                  onClick={() => onDelete(file.id, file.filename)}
                  aria-label={`删除文件 ${file.filename}`}
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default FilesTable;
