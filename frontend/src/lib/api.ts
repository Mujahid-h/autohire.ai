const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface RequestOptions {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
  isFormData?: boolean;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('autohire_token');
    }
    return null;
  }

  async request<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {}, isFormData = false } = options;
    const token = this.getToken();

    const fetchHeaders: Record<string, string> = {
      ...headers,
    };

    if (token) {
      fetchHeaders['Authorization'] = `Bearer ${token}`;
    }

    if (!isFormData) {
      fetchHeaders['Content-Type'] = 'application/json';
    }

    const fetchOptions: RequestInit = {
      method,
      headers: fetchHeaders,
    };

    if (body) {
      fetchOptions.body = isFormData ? body : JSON.stringify(body);
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, fetchOptions);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth
  login(email: string, password: string) {
    return this.request('/api/auth/login', { method: 'POST', body: { email, password } });
  }

  register(email: string, password: string, name: string, role: string = 'recruiter') {
    return this.request('/api/auth/register', { method: 'POST', body: { email, password, name, role } });
  }

  getMe() {
    return this.request('/api/auth/me');
  }

  getUsers() {
    return this.request('/api/auth/users');
  }

  updateUserRole(id: number, role: string) {
    return this.request(`/api/auth/users/${id}/role`, { method: 'PUT', body: { role } });
  }

  toggleUserStatus(id: number) {
    return this.request(`/api/auth/users/${id}/status`, { method: 'PUT' });
  }

  // Jobs
  getJobs() {
    return this.request('/api/resumes/candidates?limit=100').catch(() => ({ candidates: [] }));
  }

  // Candidates
  getCandidates(params?: { status?: string; job_id?: string; page?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request(`/api/resumes/candidates?${query}`);
  }

  getCandidate(id: number) {
    return this.request(`/api/resumes/candidates/${id}`);
  }

  updateCandidateStatus(id: number, status: string) {
    return this.request(`/api/resumes/candidates/${id}/status`, { method: 'PUT', body: { status } });
  }

  uploadResume(formData: FormData) {
    return this.request('/api/resumes/upload', { method: 'POST', body: formData, isFormData: true });
  }

  // Interviews
  getInterviews(params?: { status?: string; page?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request(`/api/interviews?${query}`);
  }

  getInterview(id: number) {
    return this.request(`/api/interviews/${id}`);
  }

  startInterview(candidate_id: number, job_id: number, type: string = 'ai-screening') {
    return this.request('/api/interviews/start', { method: 'POST', body: { candidate_id, job_id, type } });
  }

  submitResponse(interviewId: number, question_index: number, response: string) {
    return this.request(`/api/interviews/${interviewId}/respond`, { method: 'POST', body: { question_index, response } });
  }

  // Evaluations
  getEvaluations() {
    return this.request('/api/evaluations');
  }

  getEvaluation(id: number) {
    return this.request(`/api/evaluations/${id}`);
  }

  evaluateInterview(interviewId: number) {
    return this.request(`/api/evaluations/evaluate/${interviewId}`, { method: 'POST' });
  }

  getRankings(jobId: number) {
    return this.request(`/api/evaluations/rankings/${jobId}`);
  }

  // Scheduling
  getSchedules(params?: { from?: string; to?: string; status?: string }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request(`/api/scheduling?${query}`);
  }

  scheduleInterview(interview_id: number, scheduled_at: string, notes?: string) {
    return this.request('/api/scheduling/schedule', { method: 'POST', body: { interview_id, scheduled_at, notes } });
  }

  updateSchedule(id: number, data: { scheduled_at?: string; notes?: string }) {
    return this.request(`/api/scheduling/${id}`, { method: 'PUT', body: data });
  }

  cancelSchedule(id: number) {
    return this.request(`/api/scheduling/${id}`, { method: 'DELETE' });
  }

  // Notifications
  sendNotification(to: string, template: string, data: any) {
    return this.request('/api/notifications/send', { method: 'POST', body: { to, template, data } });
  }

  getNotifications() {
    return this.request('/api/notifications');
  }
}

export const api = new ApiClient(API_BASE);
export default api;
