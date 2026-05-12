const mysql = require('mysql2');

const conn = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '051101',
    database: 'crud_user' // sesuai nama database yang kita buat
});

conn.connect((err) => {
    if (err) throw err;
    console.log('Terhubung ke MySQL!');
});

module.exports = conn;