const request = require('supertest');
const app = require('../app');
require('./setup');

describe('Resource API Endpoints', () => {
  let user1Token;
  let user2Token;
  let user1Id;

  beforeEach(async () => {
    // Register user 1
    const res1 = await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'user1@campus.edu',
      password: 'Password123!',
      college: 'Apex College',
      department: 'CSE',
      academicYear: '2nd Year',
    });
    user1Token = res1.body.token;
    user1Id = res1.body.user._id;

    // Register user 2
    const res2 = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'user2@campus.edu',
      password: 'Password123!',
      college: 'Apex College',
      department: 'ECE',
      academicYear: '3rd Year',
    });
    user2Token = res2.body.token;
  });

  test('POST /api/resources should create a new listing for authenticated user', async () => {
    const res = await request(app)
      .post('/api/resources')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        title: 'Casio Scientific Calculator',
        description: 'Hardly used Casio 991EX for engineering calculus and matrices.',
        category: 'Electronics',
        type: 'Borrow',
        condition: 'Like New',
        campusLocation: 'Engineering Block Foyer',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.resource.title).toBe('Casio Scientific Calculator');
    expect(res.body.resource.owner._id).toBe(user1Id);
  });

  test('POST /api/resources should reject unauthenticated requests', async () => {
    const res = await request(app)
      .post('/api/resources')
      .send({
        title: 'Physics Lab Manual',
        description: 'Complete with solved lab records.',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/resources should support filtering and search', async () => {
    // Create two resources
    await request(app)
      .post('/api/resources')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        title: 'Algorithms CLRS Book',
        description: 'Hardcover edition for computer science students.',
        category: 'Books',
        type: 'Borrow',
        condition: 'Good',
      });

    await request(app)
      .post('/api/resources')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        title: 'Drawing Drafter',
        description: 'Drafting instrument for engineering graphics.',
        category: 'Stationery',
        type: 'Exchange',
        condition: 'Fair',
      });

    // Query for category Books
    const filterRes = await request(app)
      .get('/api/resources?category=Books');

    expect(filterRes.status).toBe(200);
    expect(filterRes.body.count).toBe(1);
    expect(filterRes.body.resources[0].title).toBe('Algorithms CLRS Book');

    // Search query
    const searchRes = await request(app)
      .get('/api/resources?search=graphics');

    expect(searchRes.status).toBe(200);
    expect(searchRes.body.count).toBe(1);
    expect(searchRes.body.resources[0].title).toBe('Drawing Drafter');
  });

  test('PATCH /api/resources/:id should prevent non-owner from updating', async () => {
    const created = await request(app)
      .post('/api/resources')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        title: 'Digital Multimeter',
        description: 'Testing circuits in electronics laboratory.',
        category: 'Lab Equipment',
        type: 'Borrow',
        condition: 'Good',
      });

    const resourceId = created.body.resource._id;

    // User 2 attempts to edit User 1's listing
    const updateRes = await request(app)
      .patch(`/api/resources/${resourceId}`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ title: 'Hacked Title' });

    expect(updateRes.status).toBe(403);
    expect(updateRes.body.success).toBe(false);
  });

  test('DELETE /api/resources/:id should allow owner to delete', async () => {
    const created = await request(app)
      .post('/api/resources')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        title: 'Calculus Notes',
        description: 'Handwritten notes for first year mathematics.',
        category: 'Notes',
        type: 'Donate',
        condition: 'Like New',
      });

    const resourceId = created.body.resource._id;

    const delRes = await request(app)
      .delete(`/api/resources/${resourceId}`)
      .set('Authorization', `Bearer ${user1Token}`);

    expect(delRes.status).toBe(200);
    expect(delRes.body.success).toBe(true);
  });
});
