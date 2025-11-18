const fs = require('fs');
const path = require('path');

const dataFile = path.join('/tmp', 'users.json');

function getUsers() {
    try {
        if (!fs.existsSync(dataFile)) {
            fs.writeFileSync(dataFile, '[]');
        }
        return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    } catch (e) {
        return [];
    }
}

function saveUsers(users) {
    try {
        fs.writeFileSync(dataFile, JSON.stringify(users, null, 2));
    } catch (e) {
        console.error('Save failed:', e);
    }
}

exports.handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
        'Content-Type': 'application/json'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    try {
        switch (event.httpMethod) {
            case 'GET':
                const users = getUsers();
                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify(users)
                };

            case 'POST':
                const newUser = JSON.parse(event.body);
                const allUsers = getUsers();
                allUsers.push(newUser);
                saveUsers(allUsers);
                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify({ success: true })
                };

            case 'PUT':
                const updatedUser = JSON.parse(event.body);
                const existingUsers = getUsers();
                const userIndex = existingUsers.findIndex(u => u.id === updatedUser.id);
                if (userIndex !== -1) {
                    existingUsers[userIndex] = updatedUser;
                    saveUsers(existingUsers);
                }
                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify({ success: true })
                };

            default:
                return {
                    statusCode: 405,
                    headers,
                    body: JSON.stringify({ error: 'Method not allowed' })
                };
        }
    } catch (error) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: error.message })
        };
    }
};