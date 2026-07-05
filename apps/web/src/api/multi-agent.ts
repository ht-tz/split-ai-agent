import { apiClient } from './client';

export interface AgentTeam {
  id: string;
  name: string;
  description: string | null;
  agents: TeamAgent[];
  strategy: 'sequential' | 'parallel' | 'debate' | 'vote';
  createdAt: string;
  updatedAt: string;
}

export interface TeamAgent {
  agentId: string;
  role: string;
  order: number;
}

export interface CreateTeamDto {
  name: string;
  description?: string;
  agents: TeamAgent[];
  strategy?: 'sequential' | 'parallel' | 'debate' | 'vote';
}

export interface UpdateTeamDto {
  name?: string;
  description?: string;
  agents?: TeamAgent[];
  strategy?: 'sequential' | 'parallel' | 'debate' | 'vote';
}

export interface TeamRun {
  id: string;
  teamId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  input: string;
  output: string | null;
  agentResults: AgentRunResult[];
  createdAt: string;
  completedAt: string | null;
}

export interface AgentRunResult {
  agentId: string;
  agentName: string;
  input: string;
  output: string;
  duration: number;
}

export interface RunTeamDto {
  teamId: string;
  input: string;
  stream?: boolean;
}

export const multiAgentApi = {
  listTeams: async (params?: { page?: number; limit?: number }): Promise<{ data: AgentTeam[]; total: number }> => {
    const response = await apiClient.get('/teams', { params });
    return response.data.data;
  },

  getTeam: async (id: string): Promise<AgentTeam> => {
    const response = await apiClient.get(`/teams/${id}`);
    return response.data.data;
  },

  createTeam: async (data: CreateTeamDto): Promise<AgentTeam> => {
    const response = await apiClient.post('/teams', data);
    return response.data.data;
  },

  updateTeam: async (id: string, data: UpdateTeamDto): Promise<AgentTeam> => {
    const response = await apiClient.patch(`/teams/${id}`, data);
    return response.data.data;
  },

  deleteTeam: async (id: string): Promise<void> => {
    await apiClient.delete(`/teams/${id}`);
  },

  runTeam: async (data: RunTeamDto): Promise<TeamRun> => {
    const response = await apiClient.post('/teams/run', data);
    return response.data.data;
  },

  getTeamRuns: async (teamId: string, params?: { page?: number; limit?: number }): Promise<{ data: TeamRun[]; total: number }> => {
    const response = await apiClient.get(`/teams/${teamId}/runs`, { params });
    return response.data.data;
  },

  getTeamRun: async (teamId: string, runId: string): Promise<TeamRun> => {
    const response = await apiClient.get(`/teams/${teamId}/runs/${runId}`);
    return response.data.data;
  },
};
