const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const createUserAndToken = async (email = 'user1@example.com', name = 'User One') => {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'password123',
    confirmPassword: 'password123',
  });
  return { token: res.body.token, user: res.body.user };
};

const daysFromTodayIso = (offsetDays) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString();
};

describe('Tasks API (/api/tasks)', () => {
  describe('Authorization & Ownership', () => {
    it('blocks unauthorized access to task endpoints with 401', async () => {
      const endpoints = [
        request(app).get('/api/tasks'),
        request(app).get('/api/tasks/stats'),
        request(app).post('/api/tasks').send({ title: 'Test', dueDate: daysFromTodayIso(1) }),
      ];

      const responses = await Promise.all(endpoints);
      responses.forEach((res) => {
        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
      });
    });

    it('prevents a user from reading, updating, or deleting another user’s task', async () => {
      const user1 = await createUserAndToken('owner@example.com', 'Owner');
      const user2 = await createUserAndToken('intruder@example.com', 'Intruder');

      const created = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${user1.token}`)
        .send({
          title: 'Private Task',
          description: 'Only owner can access',
          priority: 'High',
          status: 'Pending',
          category: 'Work',
          dueDate: daysFromTodayIso(3),
        });

      const taskId = created.body.task._id;

      const getRes = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user2.token}`);
      expect(getRes.statusCode).toBe(403);

      const putRes = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user2.token}`)
        .send({ title: 'Hacked Title' });
      expect(putRes.statusCode).toBe(403);

      const patchRes = await request(app)
        .patch(`/api/tasks/${taskId}/status`)
        .set('Authorization', `Bearer ${user2.token}`)
        .send({ status: 'Completed' });
      expect(patchRes.statusCode).toBe(403);

      const delRes = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user2.token}`);
      expect(delRes.statusCode).toBe(403);

      // Owner's list should have the task; intruder's list should be empty
      const ownerList = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${user1.token}`);
      expect(ownerList.body.tasks).toHaveLength(1);

      const intruderList = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${user2.token}`);
      expect(intruderList.body.tasks).toHaveLength(0);
    });
  });

  describe('Task CRUD operations', () => {
    it('creates, retrieves, updates, patches status, and deletes a task', async () => {
      const { token } = await createUserAndToken();

      // Create
      const createRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Build MERN Dashboard',
          description: 'Implement charts and stats cards',
          priority: 'High',
          status: 'Pending',
          category: 'Projects',
          dueDate: daysFromTodayIso(2),
        });

      expect(createRes.statusCode).toBe(201);
      expect(createRes.body.task.title).toBe('Build MERN Dashboard');
      const taskId = createRes.body.task._id;

      // Read single
      const singleRes = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(singleRes.statusCode).toBe(200);
      expect(singleRes.body.task._id).toBe(taskId);

      // Update
      const updateRes = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Build Smart Dashboard',
          priority: 'Medium',
          status: 'In Progress',
        });
      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.body.task.title).toBe('Build Smart Dashboard');
      expect(updateRes.body.task.priority).toBe('Medium');
      expect(updateRes.body.task.status).toBe('In Progress');

      // Patch status
      const patchRes = await request(app)
        .patch(`/api/tasks/${taskId}/status`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'Completed' });
      expect(patchRes.statusCode).toBe(200);
      expect(patchRes.body.task.status).toBe('Completed');

      // Delete
      const delRes = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(delRes.statusCode).toBe(200);

      // Verify 404 after delete
      const afterDel = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(afterDel.statusCode).toBe(404);
    });

    it('returns 400 for invalid ObjectId and invalid payload fields', async () => {
      const { token } = await createUserAndToken();

      const badId = await request(app)
        .get('/api/tasks/not-a-valid-id')
        .set('Authorization', `Bearer ${token}`);
      expect(badId.statusCode).toBe(400);

      const missingId = new mongoose.Types.ObjectId().toString();
      const notFoundRes = await request(app)
        .get(`/api/tasks/${missingId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(notFoundRes.statusCode).toBe(404);

      const badCreate = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '', priority: 'Urgent', dueDate: 'invalid' });
      expect(badCreate.statusCode).toBe(400);
    });
  });

  describe('Task list pagination validation', () => {
    it('rejects invalid page and limit values and accepts the limit boundaries', async () => {
      const { token } = await createUserAndToken('pagination@example.com', 'Pagination User');
      const invalidQueries = [
        ['page=0', 'Page must be a positive integer'],
        ['page=-1', 'Page must be a positive integer'],
        ['page=1.5', 'Page must be a positive integer'],
        ['page=invalid', 'Page must be a positive integer'],
        ['limit=0', 'Limit must be between 1 and 100'],
        ['limit=101', 'Limit must be between 1 and 100'],
        ['limit=50.5', 'Limit must be between 1 and 100'],
        ['limit=invalid', 'Limit must be between 1 and 100'],
      ];

      for (const [query, message] of invalidQueries) {
        const res = await request(app)
          .get(`/api/tasks?${query}`)
          .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe(message);
      }

      for (const limit of [1, 100]) {
        const res = await request(app)
          .get(`/api/tasks?page=1&limit=${limit}`)
          .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.pagination.limit).toBe(limit);
      }
    });
  });

  describe('Filtering, Searching, Sorting & Dashboard Stats', () => {
    let token;

    beforeEach(async () => {
      const auth = await createUserAndToken('filter@example.com', 'Filter User');
      token = auth.token;

      const seedTasks = [
        {
          title: 'Submit DBMS Assignment',
          priority: 'High',
          status: 'Pending',
          category: 'Education',
          dueDate: daysFromTodayIso(-2), // Overdue
        },
        {
          title: 'Prepare Sprint Demo',
          priority: 'Medium',
          status: 'In Progress',
          category: 'Work',
          dueDate: daysFromTodayIso(0), // Today
        },
        {
          title: 'Deploy Smart Task Manager',
          priority: 'High',
          status: 'Completed',
          category: 'Projects',
          dueDate: daysFromTodayIso(-1), // Completed, so NOT overdue
        },
        {
          title: 'Grocery Shopping',
          priority: 'Low',
          status: 'Pending',
          category: 'Personal',
          dueDate: daysFromTodayIso(5), // Upcoming
        },
      ];

      for (const task of seedTasks) {
        await request(app)
          .post('/api/tasks')
          .set('Authorization', `Bearer ${token}`)
          .send(task);
      }
    });

    it('filters tasks by search, status, priority, category, and dueDate', async () => {
      const searchRes = await request(app)
        .get('/api/tasks?search=DBMS')
        .set('Authorization', `Bearer ${token}`);
      expect(searchRes.statusCode).toBe(200);
      expect(searchRes.body.tasks).toHaveLength(1);
      expect(searchRes.body.tasks[0].title).toBe('Submit DBMS Assignment');

      const statusRes = await request(app)
        .get('/api/tasks?status=Pending')
        .set('Authorization', `Bearer ${token}`);
      expect(statusRes.body.tasks).toHaveLength(2);

      const priorityRes = await request(app)
        .get('/api/tasks?priority=High')
        .set('Authorization', `Bearer ${token}`);
      expect(priorityRes.body.tasks).toHaveLength(2);

      const categoryRes = await request(app)
        .get('/api/tasks?category=Work')
        .set('Authorization', `Bearer ${token}`);
      expect(categoryRes.body.tasks).toHaveLength(1);

      const overdueRes = await request(app)
        .get('/api/tasks?dueDate=overdue')
        .set('Authorization', `Bearer ${token}`);
      expect(overdueRes.body.tasks).toHaveLength(1);
      expect(overdueRes.body.tasks[0].title).toBe('Submit DBMS Assignment');

      const todayRes = await request(app)
        .get('/api/tasks?dueDate=today')
        .set('Authorization', `Bearer ${token}`);
      expect(todayRes.body.tasks).toHaveLength(1);
      expect(todayRes.body.tasks[0].title).toBe('Prepare Sprint Demo');
    });

    it('sorts tasks by priority rank (High -> Medium -> Low) and due date', async () => {
      const prioRes = await request(app)
        .get('/api/tasks?sort=priority_high')
        .set('Authorization', `Bearer ${token}`);
      expect(prioRes.statusCode).toBe(200);
      const priorities = prioRes.body.tasks.map((t) => t.priority);
      expect(priorities).toEqual(['High', 'High', 'Medium', 'Low']);

      const dueRes = await request(app)
        .get('/api/tasks?sort=due_date')
        .set('Authorization', `Bearer ${token}`);
      expect(dueRes.body.tasks[0].title).toBe('Submit DBMS Assignment');
    });

    it('computes accurate dashboard statistics from MongoDB', async () => {
      const statsRes = await request(app)
        .get('/api/tasks/stats')
        .set('Authorization', `Bearer ${token}`);

      expect(statsRes.statusCode).toBe(200);
      expect(statsRes.body.success).toBe(true);
      const { stats } = statsRes.body;

      expect(stats.totalTasks).toBe(4);
      expect(stats.completedTasks).toBe(1);
      expect(stats.pendingTasks).toBe(2);
      expect(stats.inProgressTasks).toBe(1);
      expect(stats.overdueTasks).toBe(1);
      expect(stats.completionPercentage).toBe(25);
      expect(stats.recentTasks.length).toBeLessThanOrEqual(5);
      expect(stats.upcomingDeadlines).toHaveLength(2);
      expect(stats.overdueList).toHaveLength(1);
      expect(stats.statusDistribution).toHaveLength(3);
      expect(stats.priorityDistribution).toHaveLength(3);
      expect(stats.categoryDistribution).toHaveLength(5);
    });
  });
});
