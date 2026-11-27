const request = require('supertest');
const app = require('../app');
require('./setup');

describe('Exchange Requests API Endpoints', () => {
  let ownerToken;
  let ownerId;
  let requesterToken;
  let requesterId;
  let resourceId;

  beforeEach(async () => {
    // Owner
    const res1 = await request(app).post('/api/auth/register').send({
      name: 'Owner Student',
      email: 'owner@campus.edu',
      password: 'Password123!',
      college: 'Apex College',
      department: 'CSE',
      academicYear: '3rd Year',
    });
    ownerToken = res1.body.token;
    ownerId = res1.body.user._id;

    // Requester
    const res2 = await request(app).post('/api/auth/register').send({
      name: 'Borrower Student',
      email: 'borrower@campus.edu',
      password: 'Password123!',
      college: 'Apex College',
      department: 'ECE',
      academicYear: '1st Year',
    });
    requesterToken = res2.body.token;
    requesterId = res2.body.user._id;

    // Create a resource
    const resResource = await request(app)
      .post('/api/resources')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Casio fx-991EX Calculator',
        description: 'Available for semester exams.',
        category: 'Electronics',
        type: 'Borrow',
        condition: 'Like New',
      });
    resourceId = resResource.body.resource._id;
  });

  test('POST /api/requests should allow a student to request a resource', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${requesterToken}`)
      .send({
        resourceId,
        message: 'Need this for my math exam next Monday.',
        borrowDurationDays: 5,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.request.status).toBe('Pending');
  });

  test('POST /api/requests should reject self-request', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${ownerToken}`) // Owner tries to request their own item
      .send({
        resourceId,
        message: 'Self request test',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/cannot request your own/i);
  });

  test('PATCH /api/requests/:id/status should allow owner to accept and reject non-owner approval', async () => {
    // 1. Requester submits request
    const createReq = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${requesterToken}`)
      .send({ resourceId, message: 'Please approve' });

    const reqId = createReq.body.request._id;

    // 2. Requester tries to approve their own request (should be forbidden)
    const unauthorizedAccept = await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set('Authorization', `Bearer ${requesterToken}`)
      .send({ status: 'Accepted' });

    expect(unauthorizedAccept.status).toBe(403);

    // 3. Owner approves request
    const ownerAccept = await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'Accepted' });

    expect(ownerAccept.status).toBe(200);
    expect(ownerAccept.body.request.status).toBe('Accepted');

    // 4. Verify resource status changed to Borrowed
    const checkResource = await request(app).get(`/api/resources/${resourceId}`);
    expect(checkResource.body.resource.availability).toBe('Borrowed');
  });

  test('POST /api/requests/:id/return should complete return workflow', async () => {
    // Create and accept request
    const createReq = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${requesterToken}`)
      .send({ resourceId });
    const reqId = createReq.body.request._id;

    await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'Accepted' });

    // Mark returned
    const returnRes = await request(app)
      .post(`/api/requests/${reqId}/return`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(returnRes.status).toBe(200);
    expect(returnRes.body.request.status).toBe('Returned');

    // Resource is available again
    const checkResource = await request(app).get(`/api/resources/${resourceId}`);
    expect(checkResource.body.resource.availability).toBe('Available');
  });
});
