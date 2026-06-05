export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export const apiEndpoints = {
  evaluationFiles: `${API_BASE_URL}/files`,
  prompts: `${API_BASE_URL}/prompts`,
  systemAssessments: `${API_BASE_URL}/system-assessments`,
  modelAssessments: `${API_BASE_URL}/model-assessments`,
  scoreAnalysis: `${API_BASE_URL}/score-analysis`,
};


export async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request failed:${response.statusText}`);
  }

  return response.json();
}

export async function fetchEvaluationFiles(filters = {}) {
  const query = new URLSearchParams();
  if (filters.filename) query.append("filename", filters.filename);
  if (filters.file_suffix) query.append("file_suffix", filters.file_suffix);
  if (filters.owner) query.append("owner", filters.owner);
  if (filters.eval_type) query.append("eval_type", filters.eval_type);
  if (filters.page) query.append("page", filters.page);
  if (filters.limit) query.append("limit", filters.limit);
  return requestJson(`/getFileAbstracts?${query.toString()}`);
}

// 获取预览数据
export async function getTablesData(filters = {}) {
  const query = new URLSearchParams();
  const id = filters.id || filters.file_id;
  if (id) query.append("file_id", id);
  return requestJson(`/get-table-data?${query.toString()}`);
}


export function getDownloadUrl(id) {
  return `${API_BASE_URL}/download?file_id=${id}`;
}

export async function deleteEvaluationFile(fileId) {
  return requestJson(`/deleteFile?file_id=${fileId}`, {
    method: "DELETE",
  });
}

export async function uploadEvaluationFile(file, filename, fileSuffix, evalType) {
  const formData = new FormData();
  formData.append("file", file);

  const query = new URLSearchParams({
    bucket_name: "eva-files",
    object_name: filename,
    file_type: fileSuffix,
    eval_type: evalType
  });

  const response = await fetch(`${API_BASE_URL}/upload?${query.toString()}`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.detail || `上传失败: ${response.statusText}`);
  }

  return response.json();
}




