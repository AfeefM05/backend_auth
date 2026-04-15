import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import { createApp } from '../app';
import User from '../models/User';
import Task from '../models/Task';

const app = createApp();

let userToken: string;
let adminToken: string;
let taskId: string;
let userId: string;

const testUser = {
    name: 'Test User',
    email: `testuser_${Date.now()}@test.com`,
    password: 'TestPass@123',
};

const adminUser = {
    name: 'Admin User',
    email: `adminuser_${Date.now()}@test.com`,
    password: 'AdminPass@123',
    role: 'admin',
};

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI || '');
}, 30000);

afterAll(async () => {
    // Clean up test data
    await User.deleteMany({ email: { $in: [testUser.email, adminUser.email] } });
    await Task.deleteMany({ title: { $regex: /^Test Task/ } });
    await mongoose.connection.close();
}, 30000);

// ─────────────────────────────────────────────
// 1. AUTHENTICATION
// ─────────────────────────────────────────────
describe('Auth - Registration', () => {
    it('should register a new user', async () => {
        const res = await request(app).post('/api/v1/auth/register').send(testUser);
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.token).toBeDefined();
        expect(res.body.email).toBe(testUser.email);
        expect(res.body).not.toHaveProperty('password');
        userToken = res.body.token;
        userId = res.body._id;
    });

    it('should register an admin user', async () => {
        const res = await request(app).post('/api/v1/auth/register').send(adminUser);
        expect(res.status).toBe(201);
        expect(res.body.role).toBe('admin');
        adminToken = res.body.token;
    });

    it('should reject duplicate email', async () => {
        const res = await request(app).post('/api/v1/auth/register').send(testUser);
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('should reject weak password', async () => {
        const res = await request(app).post('/api/v1/auth/register').send({
            name: 'Weak',
            email: 'weak@test.com',
            password: '12345',
        });
        expect(res.status).toBe(400);
    });

    it('should reject missing name', async () => {
        const res = await request(app).post('/api/v1/auth/register').send({
            email: 'noname@test.com',
            password: 'GoodPass@1',
        });
        expect(res.status).toBe(400);
    });

    it('should reject invalid email format', async () => {
        const res = await request(app).post('/api/v1/auth/register').send({
            name: 'Bad Email',
            email: 'notanemail',
            password: 'GoodPass@1',
        });
        expect(res.status).toBe(400);
    });
});

describe('Auth - Login', () => {
    it('should login with valid credentials', async () => {
        const res = await request(app).post('/api/v1/auth/login').send({
            email: testUser.email,
            password: testUser.password,
        });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.token).toBeDefined();
        expect(res.body).not.toHaveProperty('password');
    });

    it('should reject wrong password', async () => {
        const res = await request(app).post('/api/v1/auth/login').send({
            email: testUser.email,
            password: 'WrongPass@123',
        });
        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
    });

    it('should reject non-existent user', async () => {
        const res = await request(app).post('/api/v1/auth/login').send({
            email: 'ghost@test.com',
            password: 'GoodPass@1',
        });
        expect(res.status).toBe(401);
    });
});

describe('Auth - Profile', () => {
    it('should get profile with valid token', async () => {
        const res = await request(app)
            .get('/api/v1/auth/profile')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.email).toBe(testUser.email);
        expect(res.body).not.toHaveProperty('password');
    });

    it('should reject request without token', async () => {
        const res = await request(app).get('/api/v1/auth/profile');
        expect(res.status).toBe(401);
    });

    it('should reject request with invalid token', async () => {
        const res = await request(app)
            .get('/api/v1/auth/profile')
            .set('Authorization', 'Bearer invalidtoken123');
        expect(res.status).toBe(401);
    });
});

// ─────────────────────────────────────────────
// 2. TASK CRUD
// ─────────────────────────────────────────────
describe('Tasks - Create', () => {
    it('should create a task', async () => {
        const res = await request(app)
            .post('/api/v1/tasks')
            .set('Authorization', `Bearer ${userToken}`)
            .send({ title: 'Test Task 1', description: 'A test task' });
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.title).toBe('Test Task 1');
        taskId = res.body.data._id;
    });

    it('should reject task without title', async () => {
        const res = await request(app)
            .post('/api/v1/tasks')
            .set('Authorization', `Bearer ${userToken}`)
            .send({ description: 'No title here' });
        expect(res.status).toBe(400);
    });

    it('should reject unauthenticated create', async () => {
        const res = await request(app)
            .post('/api/v1/tasks')
            .send({ title: 'Unauthorized' });
        expect(res.status).toBe(401);
    });
});

describe('Tasks - Read', () => {
    it('should get all tasks for user (paginated)', async () => {
        const res = await request(app)
            .get('/api/v1/tasks?page=1&limit=10')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toBeInstanceOf(Array);
        expect(res.body.page).toBe(1);
        expect(res.body.totalPages).toBeDefined();
        expect(res.body.total).toBeDefined();
    });

    it('should get a single task by ID', async () => {
        const res = await request(app)
            .get(`/api/v1/tasks/${taskId}`)
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body.data._id).toBe(taskId);
    });

    it('should return 404 for non-existent task', async () => {
        const fakeId = new mongoose.Types.ObjectId().toString();
        const res = await request(app)
            .get(`/api/v1/tasks/${fakeId}`)
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(404);
    });
});

describe('Tasks - Update', () => {
    it('should update a task', async () => {
        const res = await request(app)
            .put(`/api/v1/tasks/${taskId}`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ title: 'Test Task Updated', status: 'in-progress' });
        expect(res.status).toBe(200);
        expect(res.body.data.title).toBe('Test Task Updated');
        expect(res.body.data.status).toBe('in-progress');
    });
});

describe('Tasks - Delete', () => {
    it('should delete a task', async () => {
        const res = await request(app)
            .delete(`/api/v1/tasks/${taskId}`)
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });

    it('should return 404 when deleting non-existent task', async () => {
        const fakeId = new mongoose.Types.ObjectId().toString();
        const res = await request(app)
            .delete(`/api/v1/tasks/${fakeId}`)
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(404);
    });
});

// ─────────────────────────────────────────────
// 3. ROLE-BASED ACCESS (RBAC)
// ─────────────────────────────────────────────
describe('RBAC - Admin Routes', () => {
    it('should allow admin to get all tasks', async () => {
        const res = await request(app)
            .get('/api/v1/tasks/all')
            .set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });

    it('should deny normal user from admin route', async () => {
        const res = await request(app)
            .get('/api/v1/tasks/all')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(403);
    });
});

// ─────────────────────────────────────────────
// 4. DATA OWNERSHIP
// ─────────────────────────────────────────────
describe('Data Ownership', () => {
    let otherUserToken: string;
    let ownedTaskId: string;

    it('should create a task for ownership test', async () => {
        const res = await request(app)
            .post('/api/v1/tasks')
            .set('Authorization', `Bearer ${userToken}`)
            .send({ title: 'Test Task Owned' });
        expect(res.status).toBe(201);
        ownedTaskId = res.body.data._id;
    });

    it('should create another user', async () => {
        const res = await request(app).post('/api/v1/auth/register').send({
            name: 'Other User',
            email: `otheruser_${Date.now()}@test.com`,
            password: 'OtherPass@1',
        });
        expect(res.status).toBe(201);
        otherUserToken = res.body.token;
    });

    it('should deny access to another users task', async () => {
        const res = await request(app)
            .get(`/api/v1/tasks/${ownedTaskId}`)
            .set('Authorization', `Bearer ${otherUserToken}`);
        expect(res.status).toBe(403);
    });

    it('should deny update of another users task', async () => {
        const res = await request(app)
            .put(`/api/v1/tasks/${ownedTaskId}`)
            .set('Authorization', `Bearer ${otherUserToken}`)
            .send({ title: 'Hacked' });
        expect(res.status).toBe(403);
    });

    it('should deny deletion of another users task', async () => {
        const res = await request(app)
            .delete(`/api/v1/tasks/${ownedTaskId}`)
            .set('Authorization', `Bearer ${otherUserToken}`);
        expect(res.status).toBe(403);
    });
});
