import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:5000/employees";

const emptyForm = {
  name: "",
  email: "",
  department: "",
  designation: "",
  salary: "",
};

function App() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [showRecords, setShowRecords] = useState(false); // hidden by default

  // READ - Get all employees
  const fetchEmployees = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load employees");
      }

      setEmployees(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // CREATE and UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const employeeData = {
        ...form,
        salary: Number(form.salary),
      };

      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(employeeData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Operation failed");
      }

      setMessage(
        editingId
          ? "Employee updated successfully!"
          : "Employee added successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);

      await fetchEmployees();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Ask for an ID and find that employee
  const findEmployee = (action) => {
    setMessage("");

    const id = window.prompt(`Enter Employee ID to ${action}:`);
    if (id === null) return null; // Cancel was clicked

    const employee = employees.find((emp) => String(emp.id) === id.trim());

    if (!employee) {
      setMessage("Employee not found");
    }

    return employee;
  };

  // EDIT - Load employee into form
  const handleEdit = () => {
    const employee = findEmployee("edit");
    if (!employee) return;

    setForm({
      name: employee.name || "",
      email: employee.email || "",
      department: employee.department || "",
      designation: employee.designation || "",
      salary: employee.salary ?? "",
    });

    setEditingId(employee.id);
  };

  // DELETE
  const handleDelete = async () => {
    const employee = findEmployee("delete");
    if (!employee) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${employee.name}?`
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${employee.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Delete failed");
      }

      setMessage("Employee deleted successfully!");

      if (editingId === employee.id) {
        setForm(emptyForm);
        setEditingId(null);
      }

      await fetchEmployees();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Employee Management System</h1>

      <h2>{editingId ? "Update Employee" : "Add New Employee"}</h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          name="name"
          placeholder="Employee Name"
          value={form.name}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={form.email}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <input
          type="text"
          name="department"
          placeholder="Department"
          value={form.department}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <input
          type="text"
          name="designation"
          placeholder="Designation"
          value={form.designation}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <input
          type="number"
          name="salary"
          placeholder="Salary"
          value={form.salary}
          onChange={handleChange}
          min="0"
          required
          style={styles.input}
        />

        <button type="submit" style={styles.addButton}>
          {editingId ? "Update Employee" : "Add Employee"}
        </button>

        <button
          type="button"
          onClick={() => setShowRecords(!showRecords)}
          style={styles.readButton}
        >
          {showRecords ? "Hide" : "Read"}
        </button>

        <button type="button" onClick={handleEdit} style={styles.editButton}>
          Edit
        </button>

        <button
          type="button"
          onClick={handleDelete}
          style={styles.deleteButton}
        >
          Delete
        </button>

        {editingId && (
          <button
            type="button"
            onClick={handleCancel}
            style={styles.cancelButton}
          >
            Cancel
          </button>
        )}
      </form>

      {message && <p style={styles.message}>{message}</p>}

      {showRecords && (
        <>
          <h2>Employee Records</h2>

          {loading ? (
            <p>Loading employees...</p>
          ) : employees.length === 0 ? (
            <p>No employees found. Add your first employee!</p>
          ) : (
            <div style={styles.tableContainer}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Email</th>
                    <th style={styles.th}>Department</th>
                    <th style={styles.th}>Designation</th>
                    <th style={styles.th}>Salary</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td style={styles.td}>{employee.id}</td>
                      <td style={styles.td}>{employee.name}</td>
                      <td style={styles.td}>{employee.email}</td>
                      <td style={styles.td}>{employee.department}</td>
                      <td style={styles.td}>{employee.designation}</td>
                      <td style={styles.td}>{employee.salary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const button = {
  padding: "12px 20px",
  color: "white",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
};

const styles = {
  container: {
    padding: "30px",
    fontFamily: "Arial, sans-serif",
    maxWidth: "1200px",
    margin: "auto",
  },
  heading: {
    textAlign: "center",
    color: "#17365D",
  },
  form: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginBottom: "25px",
  },
  input: {
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "5px",
    flex: "1 1 200px",
  },
  addButton: { ...button, backgroundColor: "#198754" },
  readButton: { ...button, backgroundColor: "#17365D" },
  editButton: { ...button, backgroundColor: "#0d6efd" },
  deleteButton: { ...button, backgroundColor: "#dc3545" },
  cancelButton: { ...button, backgroundColor: "#6c757d" },
  message: {
    padding: "10px",
    backgroundColor: "#e8f5e9",
    borderRadius: "5px",
  },
  tableContainer: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "15px",
  },
  th: {
    backgroundColor: "#17365D",
    color: "white",
    padding: "12px",
    border: "1px solid #ddd",
  },
  td: {
    padding: "12px",
    border: "1px solid #ddd",
    textAlign: "center",
  },
};

export default App;