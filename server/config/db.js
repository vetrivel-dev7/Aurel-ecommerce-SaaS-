
const mysql = require('mysql2/promise');

const isProduction = process.env.NODE_ENV === 'production';

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ...(isProduction && {
        ssl: {
            minVersion: 'TLSv1.2',
            rejectUnauthorized: true,
        },
    }),

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,

    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
});

module.exports = db;
