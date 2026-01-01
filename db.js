import mysql from 'mysql2';

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'qwerty'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection error:', err);
    console.log('Please make sure MySQL is running.');
    process.exit(1);
  } else {
    console.log('Connected to MySQL server');
    

    db.query('CREATE DATABASE IF NOT EXISTS employee_db', (err) => {
      if (err) {
        console.error('Error creating database:', err);
        process.exit(1);
      } else {
        db.query('USE employee_db', (err) => {
          if (err) {
            console.error('Error selecting database:', err);
            process.exit(1);
          } else {
            console.log('Using database: employee_db');
            const createTableQuery = `
              CREATE TABLE IF NOT EXISTS employees (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                mobile VARCHAR(20) NOT NULL,
                department VARCHAR(100) NOT NULL,
                designation VARCHAR(100) NOT NULL,
                salary DECIMAL(10, 2) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
              )
            `;
            
            db.query(createTableQuery, (err) => {
              if (err) {
                console.error('Error creating table:', err);
                process.exit(1);
              } else {
                console.log('Employees table ready');
              }
            });
          }
        });
      }
    });
  }
});

export default db;


