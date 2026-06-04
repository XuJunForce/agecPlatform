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


