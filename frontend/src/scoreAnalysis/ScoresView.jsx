import React from "react";
import { BarChart3 } from "lucide-react";

function ScoresView({ description }) {
  return (
    <div className="empty-state">
      <BarChart3 aria-hidden="true" />
      <h2>评测分数分析</h2>
      <p>{description}</p>
    </div>
  );
}

export default ScoresView;
