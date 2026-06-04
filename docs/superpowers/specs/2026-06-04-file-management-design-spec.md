# File Management Frontend Design Doc

This document specifies the frontend implementation for the File Management module in the `agecPlatform` application.

## 1. Routing Integration

We will register two new routes in [App.jsx](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/App.jsx):

1. `/upload`: Navigates to the placeholder `UploadFiles.jsx` component.
2. `/files/preview/:id`: Navigates to a new placeholder `FilePreview.jsx` component.

The base route `/` will continue to mount `FilesView.jsx`.

## 2. Components Specification

### 2.1 File Management Page (`FilesView.jsx`)
This component is the primary cockpit for viewing and filtering files. It consists of:

- **Upload Section (Top Left)**:
  - Displays a large NeoBrutalism style card/button: "文件上传".
  - Clicking this card navigates to `/upload` using React Router's `useNavigate()`.
  
- **Filters Section (Top Right)**:
  - A card containing 4 input fields:
    - **文件名称 (File Name)**: Text input with debounce.
    - **文件所有者 (File Owner)**: Text input with debounce.
    - **文件类型 (File Type)**: Select dropdown with options: `全部` (empty string), `csv`, `xlsx`.
    - **评测类型 (Evaluation Type)**: Select dropdown with options: `全部` (empty string), `RAG`, `Model`.
  - Changing any filter resets the current page to `1` and triggers an API fetch.

- **Files Table (Center)**:
  - Formatted using neobrutalist table styling (bold boundaries, clear typography).
  - Columns:
    - 文件名 (Filename)
    - 文件类型 (File Type)
    - 文件所有者 (File Owner)
    - 文件大小 (File Size - formatted to KB/MB)
    - 评测类型 (Evaluation Type)
    - 行数 (Line Count)
    - 预览 (Preview - eye icon button)
    - 下载 (Download - download icon button)
  - Action Actions:
    - **Preview**: Navigates to `/files/preview/:id`.
    - **Download**: Directs the browser to `/api/evaluation-files/{id}/download` to stream down the file.

- **Pagination (Bottom Right)**:
  - NeoBrutalism styled square buttons `[ 1 ] [ 2 ] [ ... ] [ > ]`.
  - Pagination updates trigger data refetches.

### 2.2 Upload Placeholder (`UploadFiles.jsx`)
- Located at `src/filesManagents/UploadFiles.jsx`.
- Standard template page displaying a header, a back button navigating to `/`, and a simple placeholder message "文件上传页面正在建设中...".

### 2.3 Preview Placeholder (`FilePreview.jsx`)
- Located at `src/filesManagents/FilePreview.jsx`.
- Standard template page showing a header, the requested file ID parsed from URL parameters, a back button navigating to `/`, and a placeholder message "文件预览页面正在建设中...".

## 3. API Integration (`api.js`)

We will update [api.js](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/api.js) to provide clean fetch helpers.

- `fetchEvaluationFiles(filters)`:
  - Parameters: `{ filename, file_type, owner, eval_type, page, limit }`
  - Sends a GET request to `/api/evaluation-files` with query parameters.
- `downloadFileUrl(id)`:
  - Returns the URL string `/api/evaluation-files/{id}/download`.

## 4. UI/Styling Specification (`styles.css`)

We will add the following neobrutalist classes to [styles.css](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/styles.css):
- `.files-grid`: Grid layout to structure the top section (Upload button + Filters container).
- `.neobrutal-btn`: Bold outline card style button for navigation and filters.
- `.neobrutal-table`: Clean table styling with `border: 3px solid #202020` and highlighted header cells.
- `.neobrutal-pagination`: Square page buttons with thick borders.
