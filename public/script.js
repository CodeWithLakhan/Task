const API_BASE_URL = 'http://localhost:3000/api';

let currentEditId = null;

// DOM Elements
const employeeForm = document.getElementById('employeeForm');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const employeeTableBody = document.getElementById('employeeTableBody');
const messageDiv = document.getElementById('message');

// Initialize: Load employees on page load
document.addEventListener('DOMContentLoaded', () => {
    loadEmployees();
});

// Task 9: Fetch API - Add Employee
employeeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Clear previous error messages
    clearErrors();
    
    // Validate form
    if (!validateForm()) {
        return;
    }

    const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        mobile: document.getElementById('mobile').value.trim(),
        department: document.getElementById('department').value.trim(),
        designation: document.getElementById('designation').value.trim(),
        salary: parseFloat(document.getElementById('salary').value)
    };

    try {
        let response;
        if (currentEditId) {
            // Task 11: Update Employee
            response = await fetch(`${API_BASE_URL}/employees/${currentEditId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
        } else {
            // Create new employee
            response = await fetch(`${API_BASE_URL}/employees`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
        }

        const data = await response.json();

        if (data.success) {
            showMessage(data.message, 'success');
            employeeForm.reset();
            loadEmployees();
            resetForm();
        } else {
            showMessage(data.message || 'An error occurred', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server. Please make sure the server is running.', 'error');
        console.error('Error:', error);
    }
});

// Task 10: Display Employee List
async function loadEmployees() {
    try {
        const response = await fetch(`${API_BASE_URL}/employees`);
        const data = await response.json();

        if (data.success) {
            displayEmployees(data.employees || []);
        } else {
            showMessage(data.message || 'Error loading employees', 'error');
            employeeTableBody.innerHTML = '<tr><td colspan="8" class="no-data">Error loading employees</td></tr>';
        }
    } catch (error) {
        showMessage('Error connecting to server. Please make sure the server is running.', 'error');
        employeeTableBody.innerHTML = '<tr><td colspan="8" class="no-data">Error connecting to server</td></tr>';
        console.error('Error:', error);
    }
}

function displayEmployees(employees) {
    if (employees.length === 0) {
        employeeTableBody.innerHTML = '<tr><td colspan="8" class="no-data">No employees found</td></tr>';
        return;
    }

    employeeTableBody.innerHTML = employees.map(employee => `
        <tr>
            <td>${employee.id}</td>
            <td>${employee.name}</td>
            <td>${employee.email}</td>
            <td>${employee.mobile}</td>
            <td>${employee.department}</td>
            <td>${employee.designation}</td>
            <td>$${parseFloat(employee.salary).toFixed(2)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editEmployee(${employee.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteEmployee(${employee.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Task 11: Update Employee (Edit)
async function editEmployee(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/employees`);
        const data = await response.json();

        if (data.success) {
            const employee = data.employees.find(emp => emp.id === id);
            
            if (employee) {
                // Populate form with employee data
                document.getElementById('name').value = employee.name;
                document.getElementById('email').value = employee.email;
                document.getElementById('mobile').value = employee.mobile;
                document.getElementById('department').value = employee.department;
                document.getElementById('designation').value = employee.designation;
                document.getElementById('salary').value = employee.salary;

                // Change button text to "Update"
                submitBtn.textContent = 'Update Employee';
                cancelBtn.style.display = 'inline-block';
                currentEditId = id;

                // Scroll to form
                document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
            }
        }
    } catch (error) {
        showMessage('Error loading employee data', 'error');
        console.error('Error:', error);
    }
}

// Cancel edit
cancelBtn.addEventListener('click', () => {
    resetForm();
});

function resetForm() {
    employeeForm.reset();
    submitBtn.textContent = 'Add Employee';
    cancelBtn.style.display = 'none';
    currentEditId = null;
    clearErrors();
}

// Task 12: Delete Employee
async function deleteEmployee(id) {
    // Confirmation popup
    if (!confirm('Are you sure you want to delete this employee?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            showMessage(data.message, 'success');
            loadEmployees(); // Refresh table
        } else {
            showMessage(data.message || 'Error deleting employee', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
        console.error('Error:', error);
    }
}

// Validation Functions
function validateForm() {
    let isValid = true;
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const mobile = document.getElementById('mobile').value.trim();
    const department = document.getElementById('department').value.trim();
    const designation = document.getElementById('designation').value.trim();
    const salary = document.getElementById('salary').value.trim();

    // Required field validation
    if (!name) {
        showError('nameError', 'Name is required');
        isValid = false;
    }

    if (!email) {
        showError('emailError', 'Email is required');
        isValid = false;
    } else {
        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError('emailError', 'Invalid email format');
            isValid = false;
        }
    }

    if (!mobile) {
        showError('mobileError', 'Mobile is required');
        isValid = false;
    }

    if (!department) {
        showError('departmentError', 'Department is required');
        isValid = false;
    }

    if (!designation) {
        showError('designationError', 'Designation is required');
        isValid = false;
    }

    if (!salary) {
        showError('salaryError', 'Salary is required');
        isValid = false;
    } else {
        // Salary numeric check
        const salaryNum = parseFloat(salary);
        if (isNaN(salaryNum) || salaryNum <= 0) {
            showError('salaryError', 'Salary must be a positive number');
            isValid = false;
        }
    }

    return isValid;
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
    }
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
    });
}

function showMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}


