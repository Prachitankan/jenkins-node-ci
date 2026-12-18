
const test = require('node:test');
const assert = require('node:assert');

const { server, setDatabase } = require('../src/app');
const { connectDB } = require('../src/db');

let client;
let baseUrl;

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
    await new Promise(resolve => server.close(resolve));
    await client.close();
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
