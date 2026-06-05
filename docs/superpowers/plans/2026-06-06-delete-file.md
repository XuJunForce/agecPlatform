# 评测文件删除功能 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在前端文件表格的右侧增加一个删除按钮，调用后端的删除接口安全地清理 MinIO 和数据库记录，并在成功删除后自动刷新文件列表。

**Architecture:** 
1. 在 `api.js` 中新增对 DELETE `/deleteFile` 接口的封装。
2. 在 `FilesAbstract.jsx` 中增加 `refreshKey` 状态和 `handleDelete` 异步逻辑，并将该函数向下传递给 `FilesTable`。
3. 在 `FilesTable.jsx` 中增加表头“删除”以及对应的行操作单元格，包含 `Trash2` 图标按钮。
4. 在 `files.css` 中为删除按钮设置 Hover 态红色高亮警示样式。

**Tech Stack:** React 19, FastAPI, SQLModel, CSS, Lucide React

---

### Task 1: API 封装

**Files:**
- Modify: `frontend/src/api.js`

- [ ] **Step 1: 新增删除 API 方法**

在 `frontend/src/api.js` 文件底部添加：
```javascript
export async function deleteEvaluationFile(fileId) {
  return requestJson(`/deleteFile?file_id=${fileId}`, {
    method: "DELETE",
  });
}
```

- [ ] **Step 2: 编译/构建验证**

运行：`npm run build` (在 `frontend` 目录下) 验证语法无误。
Expected: 编译打包成功。

- [ ] **Step 3: Commit**

```bash
git add frontend/src/api.js
git commit -m "feat(api): add deleteEvaluationFile API function"
```

---

### Task 2: 容器组件状态与回调

**Files:**
- Modify: `frontend/src/filesManagents/FilesAbstract.jsx`

- [ ] **Step 1: 导入删除 API 并添加状态与回调函数**

1. 修改文件顶部的 import，引入 `deleteEvaluationFile`：
```javascript
import { fetchEvaluationFiles, deleteEvaluationFile } from "../api";
```
2. 在 `FilesView` 组件内部添加 `refreshKey` 状态：
```javascript
const [refreshKey, setRefreshKey] = useState(0);
```
3. 修改加载数据的 `useEffect`，把 `refreshKey` 放入依赖项数组中：
```javascript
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
```
4. 增加 `handleDelete` 回调：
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
5. 将 `handleDelete` 传给 `FilesTable` 组件的 `onDelete` prop：
```javascript
            <FilesTable
              files={files}
              onPreview={(id) => navigate(`/files/preview/${id}`)}
              onDelete={handleDelete}
              formatSize={formatSize}
            />
```

- [ ] **Step 2: 编译/构建验证**

运行：`npm run build` (在 `frontend` 目录下) 验证语法无误。
Expected: 编译打包成功。

- [ ] **Step 3: Commit**

```bash
git add frontend/src/filesManagents/FilesAbstract.jsx
git commit -m "feat(files): handle file deletion logic in container"
```

---

### Task 3: 视图组件更新

**Files:**
- Modify: `frontend/src/filesManagents/FilesTable.jsx`

- [ ] **Step 1: 新增删除按钮及列**

1. 修改 import 引入 `Trash2` 图标：
```javascript
import { Eye, Download, Trash2 } from "lucide-react";
```
2. 修改 `FilesTable` 参数列表，解构 `onDelete`：
```javascript
function FilesTable({ files, onPreview, onDelete, formatSize }) {
```
3. 在表头新增一列：
```javascript
            <th style={{ width: "80px", textAlign: "center" }}>预览</th>
            <th style={{ width: "80px", textAlign: "center" }}>下载</th>
            <th style={{ width: "80px", textAlign: "center" }}>删除</th>
```
4. 在表格每一行右侧渲染删除按钮单元格：
```javascript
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
```

- [ ] **Step 2: 编译/构建验证**

运行：`npm run build` (在 `frontend` 目录下) 验证语法无误。
Expected: 编译打包成功。

- [ ] **Step 3: Commit**

```bash
git add frontend/src/filesManagents/FilesTable.jsx
git commit -m "feat(table): add delete column and delete button to table"
```

---

### Task 4: 样式调优

**Files:**
- Modify: `frontend/src/styles/files.css`

- [ ] **Step 1: 新增删除按钮悬浮状态**

在 `frontend/src/styles/files.css` 末尾加入：
```css
.action-btn.delete-btn:hover {
  background: #ffdede;
  color: #c92a2a;
  border-color: #c92a2a;
}
```

- [ ] **Step 2: 编译/构建验证**

运行：`npm run build` (在 `frontend` 目录下) 验证语法无误。
Expected: 编译打包成功。

- [ ] **Step 3: Commit**

```bash
git add frontend/src/styles/files.css
git commit -m "style(files): add red hover effect for delete button"
```
