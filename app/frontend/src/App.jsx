
import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const emptyForm = {
  name: '',
  email: '',
  department: '',
  designation: '',
  salary: '',
}

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

async function fetchEmployees() {
  const response = await fetch('/api/employees')
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || data.error || 'Unable to load employees')
  }

  return Array.isArray(data) ? data : []
}

function App() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All departments')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  // Initial employee retrieval
  useEffect(() => {
    let active = true

    fetchEmployees()
      .then((data) => {
        if (active) {
          setEmployees(data)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Unable to connect to backend')
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  // Refresh employee records
  const loadEmployees = useCallback(async () => {
    try {
      const data = await fetchEmployees()
      setEmployees(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load employees')
    }
  }, [])

  // Department filtering
  const departments = useMemo(
    () => [
      ...new Set(
        employees
          .map((employee) => employee.department)
          .filter(Boolean)
      ),
    ].sort(),
    [employees]
  )

  // Employee search
  const filteredEmployees = useMemo(() => {
    const term = search.trim().toLowerCase()

    return employees.filter((employee) => {
      const matchesSearch = [
        employee.name,
        employee.email,
        employee.department,
        employee.designation,
      ]
        .join(' ')
        .toLowerCase()
        .includes(term)

      const matchesDepartment =
        departmentFilter === 'All departments' ||
        employee.department === departmentFilter

      return matchesSearch && matchesDepartment
    })
  }, [employees, search, departmentFilter])

  // Payroll summary
  const totalPayroll = employees.reduce(
    (total, employee) => total + (Number(employee.salary) || 0),
    0
  )

  // Open add employee form
  const openAddModal = () => {
    setEditingEmployee(null)
    setFormData(emptyForm)
    setModalOpen(true)
    setError('')
  }

  // Open edit employee form
  const openEditModal = (employee) => {
    setEditingEmployee(employee)

    setFormData({
      name: employee.name || '',
      email: employee.email || '',
      department: employee.department || '',
      designation: employee.designation || '',
      salary: employee.salary ?? '',
    })

    setModalOpen(true)
    setError('')
  }

  // Close modal
  const closeModal = () => {
    if (saving) return

    setModalOpen(false)
    setEditingEmployee(null)
    setFormData(emptyForm)
  }

  // Handle input changes
  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  // Create or update employee
  const handleSubmit = async (event) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setNotice('')

    const isEditing = Boolean(editingEmployee)

    const url = isEditing
      ? `/api/employees/${editingEmployee.id}`
      : '/api/employees'

    const payload = {
      ...formData,
      salary: formData.salary === '' ? null : Number(formData.salary),
    }

    try {
      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || result.error || 'Unable to save employee'
        )
      }

      setNotice(
        isEditing
          ? 'Employee updated successfully.'
          : 'Employee created successfully.'
      )

      setModalOpen(false)
      setEditingEmployee(null)
      setFormData(emptyForm)

      await loadEmployees()
    } catch (err) {
      setError(err.message || 'Unable to save employee')
    } finally {
      setSaving(false)
    }
  }

  // Delete employee
  const handleDelete = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.name}?`
    )

    if (!confirmed) return

    setError('')
    setNotice('')

    try {
      const response = await fetch(
        `/api/employees/${employee.id}`,
        { method: 'DELETE' }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || result.error || 'Unable to delete employee'
        )
      }

      setNotice('Employee deleted successfully.')

      await loadEmployees()
    } catch (err) {
      setError(err.message || 'Unable to delete employee')
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">E</div>
          <div>
            <strong>EmployIQ</strong>
            <span>Management Portal</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          <a className="nav-link active" href="#dashboard">
            <span className="nav-icon">▦</span>
            Dashboard
          </a>

          <a className="nav-link" href="#employees">
            <span className="nav-icon">♙</span>
            Employees
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot" />
            <div>
              <strong>Application active</strong>
              <span>Employee management</span>
            </div>
          </div>

          <div className="sidebar-footer">
            AWS End-to-End DevOps Project
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Dashboard</div>
            <div className="topbar-title">Employee Management</div>
          </div>

          <div className="admin-profile">
            <div className="profile-avatar">AD</div>
            <div className="profile-info">
              <strong>Administrator</strong>
              <span>System Admin</span>
            </div>
          </div>
        </header>

        <section className="dashboard-content">
          <div className="welcome-row">
            <div>
              <h1>Welcome back!</h1>
              <p>Here's what's happening with your workforce today.</p>
            </div>

            <button className="primary-button" onClick={openAddModal}>
              <span>＋</span> Add Employee
            </button>
          </div>

          {notice && (
            <div className="notice success-notice">
              <span>✓</span>
              {notice}
              <button
                onClick={() => setNotice('')}
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          )}

          {error && (
            <div className="notice error-notice">
              <span>!</span>
              {error}
              <button
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-heading">
                <span>Total Employees</span>
                <span className="stat-icon purple">♙</span>
              </div>
              <strong className="stat-value">{employees.length}</strong>
              <span className="stat-caption">Registered employees</span>
            </article>

            <article className="stat-card">
              <div className="stat-heading">
                <span>Departments</span>
                <span className="stat-icon blue">▦</span>
              </div>
              <strong className="stat-value">
                {departments.length}
              </strong>
              <span className="stat-caption">Active departments</span>
            </article>

            <article className="stat-card">
              <div className="stat-heading">
                <span>Total Payroll</span>
                <span className="stat-icon green">₹</span>
              </div>
              <strong className="stat-value payroll-value">
                {formatCurrency(totalPayroll)}
              </strong>
              <span className="stat-caption">
                Combined employee salaries
              </span>
            </article>
          </section>

          <section className="employees-section" id="employees">
            <div className="section-heading">
              <div>
                <h2>Employee Directory</h2>
                <p>Manage and view employee information.</p>
              </div>

              <span className="record-count">
                {filteredEmployees.length} records
              </span>
            </div>

            <div className="toolbar">
              <div className="search-box">
                <span>⌕</span>
                <input
                  type="search"
                  placeholder="Search employees..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={departmentFilter}
                onChange={(event) =>
                  setDepartmentFilter(event.target.value)
                }
                aria-label="Filter by department"
              >
                <option>All departments</option>

                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>DEPARTMENT</th>
                    <th>DESIGNATION</th>
                    <th>SALARY</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="table-message">
                        Loading employees...
                      </td>
                    </tr>
                  ) : filteredEmployees.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="table-message">
                        No employees found.
                      </td>
                    </tr>
                  ) : (
                    filteredEmployees.map((employee) => (
                      <tr key={employee.id}>
                        <td>
                          <div className="employee-cell">
                            <div className="employee-avatar">
                              {getInitials(employee.name)}
                            </div>

                            <div className="employee-details">
                              <strong>{employee.name}</strong>
                              <span>{employee.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="department-label">
                            {employee.department}
                          </span>
                        </td>

                        <td>{employee.designation || '—'}</td>

                        <td className="salary-cell">
                          {formatCurrency(employee.salary)}
                        </td>

                        <td>
                          <div className="action-buttons">
                            <button
                              className="icon-button edit-button"
                              onClick={() => openEditModal(employee)}
                              title="Edit employee"
                              aria-label={`Edit ${employee.name}`}
                            >
                              ✎
                            </button>

                            <button
                              className="icon-button delete-button"
                              onClick={() => handleDelete(employee)}
                              title="Delete employee"
                              aria-label={`Delete ${employee.name}`}
                            >
                              ×
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <span>
                Showing {filteredEmployees.length} of {employees.length} employees
              </span>

              <button
                className="refresh-button"
                onClick={loadEmployees}
              >
                ↻ Refresh data
              </button>
            </div>
          </section>

          <footer className="page-footer">
            EmployIQ · React, Node.js, MySQL and Docker
          </footer>
        </section>
      </main>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={closeModal}
        >
          <section
            className="employee-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 id="modal-title">
                  {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
                </h2>

                <p>
                  {editingEmployee
                    ? 'Update employee information.'
                    : 'Enter the details to register a new employee.'}
                </p>
              </div>

              <button
                className="modal-close"
                onClick={closeModal}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label className="form-field">
                  Full Name *
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    required
                  />
                </label>

                <label className="form-field">
                  Email Address *
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="name@example.com"
                    required
                  />
                </label>

                <label className="form-field">
                  Department *
                  <input
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    placeholder="e.g. Engineering"
                    required
                  />
                </label>

                <label className="form-field">
                  Designation
                  <input
                    name="designation"
                    value={formData.designation}
                    onChange={handleInputChange}
                    placeholder="e.g. Software Engineer"
                  />
                </label>

                <label className="form-field full-width">
                  Salary (INR)
                  <input
                    type="number"
                    name="salary"
                    min="0"
                    step="0.01"
                    value={formData.salary}
                    onChange={handleInputChange}
                    placeholder="Enter salary"
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingEmployee
                      ? 'Save Changes'
                      : 'Create Employee'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default App

