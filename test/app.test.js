
const test = require('node:test');
const assert = require('node:assert');

const { server, setDatabase } = require('../src/app');
const { connectDB } = require('../src/db');

let client;
let baseUrl;
let createdUserId;

// Runs before the tests
test.before(async () => {
    const connection = await connectDB('learning_test');

    client = connection.client;
    setDatabase(connection.db);

    await new Promise(resolve => server.listen(0, resolve));

    const port = server.address().port;
    baseUrl = `http://localhost:${port}`;
});

// Runs after the tests
test.after(async () => {
    if (server.listening) {
        await new Promise(resolve => server.close(resolve));
    }

    if (client) {
        await client.close();
    }
});

// Our existing home route test
test('Home route should return welcome message', async () => {
    const response = await fetch(`${baseUrl}/`);
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(
        data.message,
        'Welcome to Jenkins CI/CD Project!'
    );
});

// Post test
test('POST /users should create a new user', async () => {
    const response = await fetch(`${baseUrl}/users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name: 'Test Student',
            topic: 'Automated Testing'
        })
    });

    const data = await response.json();
    createdUserId = data.insertedId;


    assert.strictEqual(response.status, 201);
    assert.strictEqual(
        data.message,
        'User created successfully'
    );
    assert.ok(data.insertedId);
});

//missing fields

test('POST /users should reject missing fields', async () => {
    const response = await fetch(`${baseUrl}/users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name: 'Test Student'
        })
    });

    const data = await response.json();

    assert.strictEqual(response.status, 400);
    assert.strictEqual(
        data.message,
        'Name and topic are required'
    );
});

//Invalid Json

test('POST /users should reject invalid JSON', async () => {
    const response = await fetch(`${baseUrl}/users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: '{ invalid json }'
    });

    const data = await response.json();

    assert.strictEqual(response.status, 400);
    assert.strictEqual(data.message, 'Invalid JSON');
});

//Get Users

test('GET /users should return all users', async () => {
    const response = await fetch(`${baseUrl}/users`);
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.ok(Array.isArray(data));
    assert.ok(
        data.some(user => user.name === 'Test Student')
    );
});

//PuT users

test('PUT /users/:id should update user topic', async () => {
    const response = await fetch(`${baseUrl}/users/${createdUserId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            topic: 'Docker and CI/CD'
        })
    });

    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(data.message, 'User updated successfully');
});

//Invalid id pUT
test('PUT /users/:id should reject invalid ID', async () => {
    const response = await fetch(`${baseUrl}/users/invalid-id`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            topic: 'Docker'
        })
    });

    const data = await response.json();

    assert.strictEqual(response.status, 400);
    assert.strictEqual(data.message, 'Invalid user ID');
});

// valid id but missing user

test('PUT /users/:id should return 404 for missing user', async () => {
    const response = await fetch(
        `${baseUrl}/users/507f1f77bcf86cd799439011`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                topic: 'Docker'
            })
        }
    );

    const data = await response.json();

    assert.strictEqual(response.status, 404);
    assert.strictEqual(data.message, 'User not found');
});

// missing topic

test('PUT /users/:id should reject missing topic', async () => {
    const response = await fetch(`${baseUrl}/users/${createdUserId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
    });

    const data = await response.json();

    assert.strictEqual(response.status, 400);
    assert.strictEqual(data.message, 'Topic is required');
});

//Empty topic
test('PUT /users/:id should reject empty topic', async () => {
    const response = await fetch(`${baseUrl}/users/${createdUserId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: '   ' })
    });

    const data = await response.json();

    assert.strictEqual(response.status, 400);
    assert.strictEqual(data.message, 'Topic is required');
});

//Invalid Topic
test('PUT /users/:id should reject non-string topic', async () => {
    const response = await fetch(`${baseUrl}/users/${createdUserId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: 123 })
    });

    const data = await response.json();

    assert.strictEqual(response.status, 400);
    assert.strictEqual(data.message, 'Topic is required');
});

// Delete User
test('DELETE /users/:id should delete user', async () => {
    const response = await fetch(`${baseUrl}/users/${createdUserId}`, {
        method: 'DELETE'
    });

    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(data.message, 'User deleted successfully');
});

// Invalid Delete

test('DELETE /users/:id should reject invalid ID', async () => {
    const response = await fetch(`${baseUrl}/users/invalid-id`, {
        method: 'DELETE'
    });

    const data = await response.json();

    assert.strictEqual(response.status, 400);
    assert.strictEqual(data.message, 'Invalid user ID');
});

// missing user delete 
test('DELETE /users/:id should return 404 for missing user', async () => {
    const response = await fetch(
        `${baseUrl}/users/507f1f77bcf86cd799439011`,
        {
            method: 'DELETE'
        }
    );

    const data = await response.json();

    assert.strictEqual(response.status, 404);
    assert.strictEqual(data.message, 'User not found');
});

// delete with query parameters
test('DELETE /users/:id should work with query parameters', async () => {
    const createResponse = await fetch(`${baseUrl}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Query Test',
            topic: 'URL Parameters'
        })
    });

    const createdData = await createResponse.json();

    const response = await fetch(
        `${baseUrl}/users/${createdData.insertedId}?source=admin`,
        { method: 'DELETE' }
    );

    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(data.message, 'User deleted successfully');
});