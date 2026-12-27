import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.JWT_SECRET = 'test-secret';
const { default: app } = await import('../src/app.js');

let db;
const tokens = {};
const auth = (name) => ({ Authorization: `Bearer ${tokens[name]}` });

before(async () => {
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
  await mongoose.model('User').init(); // wait for the unique indexes
  for (const name of ['asha', 'ravi']) {
    const res = await request(app).post('/api/auth/signup').send({ username: name, email: `${name}@test.com`, password: 'secret123' });
    assert.equal(res.status, 201);
    tokens[name] = res.body.token;
  }
});

after(async () => {
  await mongoose.disconnect();
  await db.stop();
});

test('signup rejects duplicates and bad input, and never returns the password hash', async () => {
  const send = (body) => request(app).post('/api/auth/signup').send(body);
  assert.equal((await send({ username: 'asha', email: 'new@test.com', password: 'secret123' })).status, 409);
  assert.equal((await send({ username: 'new_user', email: 'ASHA@test.com', password: 'secret123' })).status, 409);
  assert.equal((await send({ username: 'x', email: 'x@test.com', password: 'secret123' })).status, 400);
  assert.equal((await send({ username: 'okname', email: 'ok@test.com', password: '123' })).status, 400);
  const ok = await send({ username: 'meera', email: 'meera@test.com', password: 'secret123' });
  assert.ok(!JSON.stringify(ok.body).includes('$2'));
});

test('login checks the password and blocks query injection', async () => {
  const send = (body) => request(app).post('/api/auth/login').send(body);
  assert.equal((await send({ email: 'asha@test.com', password: 'secret123' })).status, 200);
  assert.equal((await send({ email: 'asha@test.com', password: 'wrong' })).status, 401);
  assert.equal((await send({ email: { $gt: '' }, password: 'secret123' })).status, 401);
});

test('a post needs login and text or an image', async () => {
  const image = 'data:image/png;base64,iVBORw0KGgo=';
  const send = (body) => request(app).post('/api/posts').set(auth('asha')).send(body);
  assert.equal((await request(app).post('/api/posts').send({ text: 'hi' })).status, 401);
  assert.equal((await send({ text: '  ' })).status, 400);
  assert.equal((await send({ image: 'https://example.com/a.png' })).status, 400);
  assert.equal((await send({ text: 'text only' })).status, 201);
  assert.equal((await send({ image })).status, 201);
  assert.equal((await send({ text: 'both', image })).status, 201);
});

test('likes count once per user, and comments save the username', async () => {
  const { body: post } = await request(app).post('/api/posts').set(auth('asha')).send({ text: 'like me' });
  const url = `/api/posts/${post.id}`;
  await request(app).put(`${url}/like`).set(auth('ravi'));
  const liked = await request(app).put(`${url}/like`).set(auth('ravi'));
  assert.deepEqual(liked.body.likes, ['ravi']);
  const unliked = await request(app).delete(`${url}/like`).set(auth('ravi'));
  assert.equal(unliked.body.likeCount, 0);

  const commented = await request(app).post(`${url}/comments`).set(auth('ravi')).send({ text: 'Nice!' });
  assert.equal(commented.body.commentCount, 1);
  assert.equal(commented.body.comments[0].username, 'ravi');
  assert.equal((await request(app).post(`${url}/comments`).set(auth('ravi')).send({ text: ' ' })).status, 400);
  assert.equal((await request(app).put('/api/posts/bad-id/like').set(auth('ravi'))).status, 404);
});

test('the public feed is newest first and pages without repeats', async () => {
  for (let i = 0; i < 5; i += 1) await request(app).post('/api/posts').set(auth('asha')).send({ text: `post ${i}` });
  const first = await request(app).get('/api/posts?limit=3');
  assert.equal(first.body.posts[0].text, 'post 4');
  const ids = first.body.posts.map((p) => p.id);
  let cursor = first.body.nextCursor;
  while (cursor) {
    const page = await request(app).get(`/api/posts?limit=3&before=${cursor}`);
    ids.push(...page.body.posts.map((p) => p.id));
    cursor = page.body.nextCursor;
  }
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, await mongoose.model('Post').countDocuments());
});

test('the database has only two collections', async () => {
  const names = (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name).sort();
  assert.deepEqual(names, ['posts', 'users']);
});
