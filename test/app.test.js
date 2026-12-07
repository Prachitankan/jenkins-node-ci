
const test = require('node:test');
const assert = require('node:assert');
const server = require('../src/app');

test('Home route should return welcome message', async () => {
    await new Promise(resolve => server.listen(0, resolve));

    const port = server.address().port;
    const response = await fetch(`http://localhost:${port}/`);
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(
        data.message,
        'Welcome to Jenkins CI/CD Project!'
    );

    await new Promise(resolve => server.close(resolve));
});
