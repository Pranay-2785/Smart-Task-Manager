import api from './api';

const taskService = {
  getStats: async () => {
    const { data } = await api.get('/tasks/stats');
    return data;
  },

  getTasks: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/tasks', { params: cleanParams });
    return data;
  },

  getTaskById: async (id) => {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },

  createTask: async (payload) => {
    const { data } = await api.post('/tasks', payload);
    return data;
  },

  updateTask: async (id, payload) => {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data;
  },

  updateTaskStatus: async (id, status) => {
    const { data } = await api.patch(`/tasks/${id}/status`, { status });
    return data;
  },

  deleteTask: async (id) => {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },
};

export default taskService;
