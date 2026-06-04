import React from "react";
import { Bot } from "lucide-react";

function ModelsView({ description }) {
  return (
    <div className="empty-state">
      <Bot aria-hidden="true" />
      <h2>模型评估</h2>
      <p>{description}</p>
    </div>
  );
}

export default ModelsView;
