import { useMemo } from "react";
import {
  BarChart3,
  Bot,
  ClipboardCheck,
  FileText,
  MessageSquareText,
} from "lucide-react";
import { Routes, Route, NavLink, useLocation } from "react-router-dom";
import { API_BASE_URL, apiEndpoints } from "./api.js";
import FilesView from "./filesManagents/FilesAbstract.jsx";
import UploadFiles from "./filesManagents/UploadFiles.jsx";
import FilePreview from "./filesManagents/FilePreview.jsx";
import PromptsView from "./promptManagements/PromptsView.jsx";
import SystemView from "./systemEVA/SystemView.jsx";
import ModelsView from "./modelsEVA/ModelsView.jsx";
import ScoresView from "./scoreAnalysis/ScoresView.jsx";
import "./styles/index.css";

import webIcon from "../assets/webIcon.png";

const navItems = [
  {
    id: "files",    // 唯一标识符
    path: "/",      // 浏览器中的URL路径
    label: "评测文件", // 侧栏上显示的文字
    icon: FileText,  // 侧栏上现实的 Lucide 图标组件
    component: FilesView,  // 这个页面对应的 React 组件
    endpoint: apiEndpoints.evaluationFiles,  // 后段 Python 对应的 API 接口地址
    description: "上传、查看和管理评测数据文件",  // 页面的文字介绍
  },
  {
    id: "prompts",
    path: "/prompts",
    label: "提示词管理",
    icon: MessageSquareText,
    component: PromptsView,
    endpoint: apiEndpoints.prompts,
    description: "维护评测提示词、版本和启用状态。",
  },
  {
    id: "system",
    path: "/system",
    label: "系统效果评估",
    icon: ClipboardCheck,
    component: SystemView,
    endpoint: apiEndpoints.systemAssessments,
    description: "汇总系统级评测结果与人工复核状态。",
  },
  {
    id: "models",
    path: "/models",
    label: "模型评估",
    icon: Bot,
    component: ModelsView,
    endpoint: apiEndpoints.modelAssessments,
    description: "对比不同模型在同一评测集上的表现。",
  },
  {
    id: "scores",
    path: "/scores",
    label: "评测分数分析",
    icon: BarChart3,
    component: ScoresView,
    endpoint: apiEndpoints.scoreAnalysis,
    description: "分析评分分布、异常样本和维度得分。",
  },
];

function App() {
  const location = useLocation();
  // 只有当 location.pathname 发生变化时，才重新执行 useMemo 里面的函数，重新计算 activeItem
  const activeItem = useMemo(() => {
    return navItems.find((item) => item.path === location.pathname) || navItems[0];
  }, [location.pathname]);

  return (
    <main className="app-frame" >
      <aside className="sidebar">
        <section className="profile" >
          <img src={webIcon} alt="agecMascot" />
        </section>

        <nav className="navigation" >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                className="nav-item"
                key={item.id}
                to={item.path}
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <section className="main-panel" aria-label="主内容区域">
        <div className="workspace-body">
          <Routes>
            {navItems.map((item) => {
              const Component = item.component;
              return (
                <Route
                  key={item.id}
                  path={item.path}
                  element={<Component description={item.description} />}
                />
              );
            })}
            <Route path="/upload" element={<UploadFiles />} />
            <Route path="/files/preview/:id" element={<FilePreview />} />
          </Routes>
        </div>
      </section>
    </main>
  );
}

export default App;



















