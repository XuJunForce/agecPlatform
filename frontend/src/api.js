export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export const apiEndpoints = {
  evaluationFiles: `${API_BASE_URL}/evaluation-files`,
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

  if(!response.ok) {
    throw new Error(`Request failed:${response.statusText}`);
  }

  return response.json();
}

export async function fetchEvaluationFiles(filters = {}) {
  const query = new URLSearchParams();
  if (filters.filename) query.append("filename", filters.filename);
  if (filters.file_type) query.append("file_type", filters.file_type);
  if (filters.owner) query.append("owner", filters.owner);
  if (filters.eval_type) query.append("eval_type", filters.eval_type);
  if (filters.page) query.append("page", filters.page);
  if (filters.limit) query.append("limit", filters.limit);

  return requestJson(`/evaluation-files?${query.toString()}`);
}

export function getDownloadUrl(id) {
  return `${apiEndpoints.evaluationFiles}/${id}/download`;
}



