import React from "react"
import { FileText } from "lucide-react"

function FilesView({ description }) {
  return (
    <div className="empty-state">
      <FileText aria-hidden="true" />
      <h2>评测文件</h2>
      <p>{description}</p>
    </div>
  );
}

export default FilesView;