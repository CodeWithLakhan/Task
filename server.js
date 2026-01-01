import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import db from './db.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

app.post('/api/employees', (req, res) => {
  const { name, email, mobile, department, designation, salary } = req.body;

  if (!name || !email || !mobile || !department || !designation || !salary) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid email format' 
    });
  }

  if (isNaN(salary) || parseFloat(salary) <= 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'Salary must be a positive number' 
    });
  }

  const query = 'INSERT INTO employees (name, email, mobile, department, designation, salary) VALUES (?, ?, ?, ?, ?, ?)';
  
  db.query(query, [name, email, mobile, department, designation, salary], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ 
          success: false, 
          message: 'Email already exists' 
        });
      }
      return res.status(500).json({ 
        success: false, 
        message: 'Error creating employee', 
        error: err.message 
      });
    }
    
    res.status(201).json({ 
      success: true, 
      message: 'Employee created successfully', 
      employeeId: result.insertId 
    });
  });
});

app.get('/api/employees', (req, res) => {
  const query = 'SELECT * FROM employees ORDER BY id DESC';
  
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error fetching employees', 
        error: err.message 
      });
    }
    
    if (results.length === 0) {
      return res.status(200).json({ 
        success: true, 
        message: 'No employees found', 
        employees: [] 
      });
    }
    
    res.status(200).json({ 
      success: true, 
      employees: results 
    });
  });
});

app.put('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, mobile, department, designation, salary } = req.body;

  if (!name || !email || !mobile || !department || !designation || !salary) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid email format' 
    });
  }

  if (isNaN(salary) || parseFloat(salary) <= 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'Salary must be a positive number' 
    });
  }

  db.query('SELECT * FROM employees WHERE id = ?', [id], (err, results) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error checking employee', 
        error: err.message 
      });
    }

    if (results.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Employee not found' 
      });
    }

    // Update employee
    const query = 'UPDATE employees SET name = ?, email = ?, mobile = ?, department = ?, designation = ?, salary = ? WHERE id = ?';
    
    db.query(query, [name, email, mobile, department, designation, salary, id], (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ 
            success: false, 
            message: 'Email already exists' 
          });
        }
        return res.status(500).json({ 
          success: false, 
          message: 'Error updating employee', 
          error: err.message 
        });
      }
      
      res.status(200).json({ 
        success: true, 
        message: 'Employee updated successfully' 
      });
    });
  });
});

// Task 6: Delete Employee API (DELETE)
app.delete('/api/employees/:id', (req, res) => {
  const { id } = req.params;

  // Check if employee exists
  db.query('SELECT * FROM employees WHERE id = ?', [id], (err, results) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error checking employee', 
        error: err.message 
      });
    }

    if (results.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Employee not found' 
      });
    }

    // Delete employee
    db.query('DELETE FROM employees WHERE id = ?', [id], (err, result) => {
      if (err) {
        return res.status(500).json({ 
          success: false, 
          message: 'Error deleting employee', 
          error: err.message 
        });
      }
      
      res.status(200).json({ 
        success: true, 
        message: 'Employee deleted successfully' 
      });
    });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});


