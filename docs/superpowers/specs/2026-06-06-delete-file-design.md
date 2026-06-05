# 评测文件删除功能设计说明书

本项目旨在在“评测文件”管理列表页面的每一行右侧增加删除功能，实现对已上传评测文件的安全清理。

## 1. 架构与流程

前端通过发送 `DELETE` 请求给后端 FastAPI 提供的 `/deleteFile` 接口，传输需要删除的 `file_id`。
后端在成功执行 MinIO 存储桶文件清理和 SQLModel 数据库记录删除后，返回成功状态，前端随之重新请求并拉取最新的文件列表数据以保持界面同步。

### 时序图 / 数据流

```mermaid
sequenceDiagram
    participant User as 用户
    participant FE as 前端 (React)
    participant BE as 后端 (FastAPI)
    participant MinIO as 对象存储 (MinIO)
    participant DB as 数据库 (SQLModel)

    User->>FE: 点击“删除”按钮
    FE->>User: 弹出 window.confirm 确认提示框
    User->>FE: 确认删除
    FE->>BE: 发送 DELETE /deleteFile?file_id={id}
    BE->>MinIO: 清理对应的文件对象
    BE->>DB: 删除对应的文件记录 (FilesAbstract)
    DB-->>BE: 确认删除成功
    BE-->>FE: 返回 { "status": "success", "message": "文件成功...删除" }
    FE->>User: 弹窗提示“删除成功”
    FE->>FE: 刷新列表数据 (递增 refreshKey，重触发 fetchEvaluationFiles)
    FE->>User: 显示更新后的文件列表
```

## 2. 前端变更

### 2.1 API 封装 (`frontend/src/api.js`)
在 `api.js` 中新增并导出 `deleteEvaluationFile` 函数：

```javascript
export async function deleteEvaluationFile(fileId) {
  return requestJson(`/deleteFile?file_id=${fileId}`, {
    method: "DELETE",
  });
}
```

### 2.2 状态管理与回调 (`frontend/src/filesManagents/FilesAbstract.jsx`)
- 添加 `refreshKey` 状态变量：
  ```javascript
  const [refreshKey, setRefreshKey] = useState(0);
  ```
- 修改 `useEffect` 获取数据的依赖项，增加 `refreshKey`：
  ```javascript
  useEffect(() => {
    // ... 原拉取逻辑
  }, [debouncedFilters, page, limit, refreshKey]);
  ```
- 新增 `handleDelete` 异步逻辑：
  ```javascript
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
  ```
- 将 `handleDelete` 传给 `FilesTable` 的 `onDelete` 属性。

### 2.3 UI 渲染 (`frontend/src/filesManagents/FilesTable.jsx`)
- 表头中新增“删除”字段：
  ```jsx
  <th style={{ width: "80px", textAlign: "center" }}>删除</th>
  ```
- 每行添加删除按钮，使用 `lucide-react` 的 `Trash2` 图标：
  ```jsx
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
  ```

### 2.4 样式表现 (`frontend/src/styles/files.css`)
为删除按钮定制专属悬浮危险提示样式，保持 Neo-Brutalist（新丑风/新粗野主义）的厚重边框阴影风格：
```css
.action-btn.delete-btn:hover {
  background: #ffdede;
  color: #c92a2a;
  border-color: #c92a2a;
}
```

## 3. 测试与验证

### 自动化与手动验证
1. 列表界面加载后，可看到新增的“删除”一栏及每行右侧的垃圾桶图标。
2. 鼠标悬浮到删除按钮时，背景色及图标变为危险提示红色（`#ffdede` & `#c92a2a`）。
3. 点击删除按钮，弹出 `window.confirm`，选择“取消”则无动作，确认则发送网络请求。
4. 网络请求返回成功后，触发列表重新加载，该文件从列表消失。
