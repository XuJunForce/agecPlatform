import React from "react";
import { ClipboardCheck } from "lucide-react";

function SystemView({ description }) {
  return (
    <div className="empty-state">
      <ClipboardCheck aria-hidden="true" />
      <h2>系统效果评估</h2>
      <p>{description}</p>
    </div>
  );
}

export default SystemView;
