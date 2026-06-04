import React from "react";
import { MessageSquareText } from "lucide-react";

function PromptsView({ description }) {
  return (
    <div className="empty-state">
      <MessageSquareText aria-hidden="true" />
      <h2>提示词管理</h2>
      <p>{description}</p>
    </div>
  );
}

export default PromptsView;
