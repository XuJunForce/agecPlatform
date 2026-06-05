# File Preview Frontend Design Specification

This document details the frontend implementation plan for the file preview page in the AGEC platform.

## User Review Required

> [!NOTE]
> This is a frontend-only task. The API layer uses mock data to simulate file parsing. Once the backend endpoint `/files/{id}/preview` is ready, the fetch call can be hooked up directly.

## Proposed Changes

### Frontend Component

#### [MODIFY] [FilePreview.jsx](file:///Users/xujunforce/PycharmProjects/agecPlatform/frontend/src/filesManagents/FilePreview.jsx)
- Complete design of the file metadata header panel.
- Implement dynamic table structure to render any set of CSV/Excel headers and row data.
- Support loading state, error display, and download functionality using the existing styling framework.

## Detailed Design

### Mock Data Structure
The state `fileInfo` will hold:
```json
{
  "id": "1",
  "filename": "rag_eval_enterprise_kb.csv",
  "file_suffix": "csv",
  "file_size": 145820,
  "owner": "xujunfeng",
  "eva_type": "RAG",
  "headers": ["序号", "评测问题 (Query)", "参考答案 (Ground Truth)", "模型输出 (Output)", "评分 (Score)", "复核结果"],
  "rows": [
    ["1", "企业年假政策是什么？", "员工满一年享5天年假...", "年假政策如下：满1年5天...", "0.95", "已通过"],
    ["2", "如何申请差旅报销？", "在OA系统差旅模块填写申请单...", "你可以直接联系行政人员报销...", "0.40", "待复核"],
    ["3", "如何修改RAG系统的检索参数？", "修改 config.yaml 中的 top_k 值...", "修改配置文件里的检索数...", "0.88", "已通过"]
  ]
}
```

### Layout and Styles
We will use grid templates to style the Metadata card:
```css
/* Meta card layout */
.metadata-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 24px;
  align-items: center;
}
```

## Verification Plan

### Manual Verification
- Navigate to `/files/preview/1` by clicking preview on the file list.
- Verify return button brings us back to `/`.
- Verify file metadata is styled in neo-brutalist cards.
- Verify table headers and values render correctly and scrolling is smooth.
