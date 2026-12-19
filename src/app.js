
const http = require('http');
const { connectDB } = require('./db');
const { ObjectId } = require('mongodb');

const PORT = process.env.PORT || 3000;
let db;
function sendError(res, statusCode, message) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json'
    });

    res.end(JSON.stringify({ message }));
}

const server = http.createServer(async (req, res) => {
    if (req.url === '/') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            message: 'Welcome to Jenkins CI/CD Project!'
        }));
    }
    else if (req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            status: 'OK',
            message: 'Application is healthy'
        }));
    }
    else if (req.method === 'POST' && req.url === '/users') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            let user;

            try {
                user = JSON.parse(body);

                if (
                    typeof user.name !== 'string' ||
                    !user.name.trim() ||
                    typeof user.topic !== 'string' ||
                    !user.topic.trim()
                ) {
                    return sendError(res, 400, 'Name and topic are required');
                }

            } catch (error) {
                return sendError(res, 400, 'Invalid JSON');
            }

            try {
                const result = await db.collection('users').insertOne(user);

                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    message: 'User created successfully',
                    insertedId: result.insertedId
                }));
            } catch (error) {
                console.error(error);
                sendError(res, 500, 'Database error');
            }
        });
    }
    else if (req.method === 'PUT' && req.url.startsWith('/users/')) {
        const id = req.url.split('/')[2];

        if (!ObjectId.isValid(id)) {
            return sendError(res, 400, 'Invalid user ID');
        }

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            let data;

            try {
                data = JSON.parse(body);
            } catch (error) {
                return sendError(res, 400, 'Invalid JSON');
            }

            if (
                typeof data.topic !== 'string' ||
                !data.topic.trim()
            ) {
                return sendError(res, 400, 'Topic is required');
            }

            try {
                const result = await db.collection('users').updateOne(
                    { _id: new ObjectId(id) },
                    { $set: { topic: data.topic } }
                );

                if (result.matchedCount === 0) {
                    return sendError(res, 404, 'User not found');
                }
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    message: 'User updated successfully'
                }));

            } catch (error) {
                console.error('Error updating user:', error);

                sendError(res, 500, 'Internal server error');
            }
        });
    }
    else if (req.method === 'DELETE' && req.url.startsWith('/users/')) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const id = url.pathname.split('/')[2];

        if (!ObjectId.isValid(id)) {
            return sendError(res, 400, 'Invalid user ID');
        }

        try {
            const result = await db.collection('users').deleteOne({
                _id: new ObjectId(id)
            });

            if (result.deletedCount === 0) {
                return sendError(res, 404, 'User not found');
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                message: 'User deleted successfully'
            }));

        } catch (error) {
            console.error(error);

            sendError(res, 500, 'Internal server error');
        }
    }
    else if (req.method === 'GET' && req.url === '/users') {
        try {
            const users = await db.collection('users').find().toArray();

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(users));

        } catch (error) {
            console.error('Error fetching users:', error);
            return sendError(res, 500, 'Failed to fetch users');
        }
    }
    else {
        return sendError(res, 404, 'Route not found');
    }
});


if (require.main === module) {
    connectDB()
        .then((database) => {
            db = database.db;
            server.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error('Application startup failed:', error);
            process.exit(1);
        });
}


function setDatabase(database) {
    db = database;
}

module.exports = { server, setDatabase };