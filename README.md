# AWS End-to-End DevOps Project

An end-to-end DevOps portfolio project demonstrating how to develop, containerize, automate, deploy, secure, and monitor a three-tier Employee Management System on AWS.

## 1. Project Overview

This project is being developed incrementally, starting with local application development and progressing toward cloud deployment and DevOps automation.

The application follows a three-tier architecture:

| Tier | Technology | Responsibility |
|---|---|---|
| Frontend | React | User interface |
| Backend | Node.js, Express.js | REST API and business logic |
| Database | MySQL | Employee data storage |

## 2. Technology Stack

| Area | Technologies |
|---|---|
| Application | React, Node.js, Express.js |
| Database | MySQL |
| Programming | JavaScript, SQL |
| Source Control | Git, GitHub |
| Development Environment | Windows 11, Ubuntu WSL2, VS Code |
| Containers | Docker, Docker Compose |
| CI/CD | Jenkins |
| Code Quality | SonarQube |
| Security Scanning | Trivy |
| Infrastructure as Code | Terraform |
| Container Registry | Amazon ECR |
| Orchestration | Kubernetes, Amazon EKS, Helm |
| GitOps | Argo CD |
| Monitoring | Prometheus, Grafana, Amazon CloudWatch |

## 3. Repository Structure

```text
aws-end-to-end-devops/
├── app/
│   ├── frontend/
│   └── backend/
│       ├── src/
│       │   ├── config/
│       │   │   └── db.js
│       │   ├── controllers/
│       │   │   └── employeeController.js
│       │   ├── routes/
│       │   │   └── employeeRoutes.js
│       │   └── server.js
│       ├── package.json
│       └── package-lock.json
├── docker/
├── documentation/
├── helm/
├── jenkins/
├── kubernetes/
├── monitoring/
├── scripts/
├── terraform/
├── .gitignore
└── README.md
```

## 4. Current Development Environment

| Component | Configuration |
|---|---|
| Operating System | Windows 11 |
| Linux Environment | Ubuntu on WSL2 |
| Node.js | 24.23.0 |
| npm | 11.21.3 |
| Docker | Docker Desktop |
| Docker Compose | Installed and verified |
| Database Container | MySQL 8.4 |
| Backend Port | 5000 |
| Database Port | 3306 |

## 5. Development Progress

### Completed

- Created the GitHub repository and configured SSH authentication.
- Created the project directory structure.
- Configured Ubuntu WSL2 and VS Code development environment.
- Installed Node.js using NVM.
- Installed and configured Docker Desktop WSL2 integration.
- Verified Docker Engine and Docker Compose.
- Initialized the Node.js Express backend.
- Installed Express, MySQL2, CORS, dotenv, and Nodemon.
- Created a MySQL Docker container with persistent volume storage.
- Created the `employee_db` database.
- Created the `employees` table.
- Inserted sample employee records.
- Configured Node.js connectivity to MySQL.
- Implemented backend health-check endpoints.
- Implemented employee CRUD controllers and API routes.
- Successfully tested GET, POST, and PUT employee APIs.

### Current API Test Status

| API | Method | Endpoint | Status |
|---|---|---|---|
| Health Check | GET | `/health` | Verified |
| Database Health | GET | `/db-health` | Verified |
| Get All Employees | GET | `/api/employees` | Verified |
| Get Employee by ID | GET | `/api/employees/:id` | Implemented |
| Create Employee | POST | `/api/employees` | Verified |
| Update Employee | PUT | `/api/employees/:id` | Verified |
| Delete Employee | DELETE | `/api/employees/:id` | Implemented; test pending |

## 6. Backend Setup

Navigate to the backend directory:

```bash
cd app/backend
```

Install dependencies:

```bash
npm install
```

Configure the environment variables in a local `.env` file:

```env
PORT=5000

DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=YOUR_LOCAL_MYSQL_PASSWORD
DB_NAME=employee_db
DB_PORT=3306
```

Start the development server:

```bash
npm run dev
```

The backend starts on:

```text
http://localhost:5000
```

## 7. MySQL Database

The application uses MySQL 8.4 running in a Docker container.

Database name:

```text
employee_db
```

Table:

```text
employees
```

Table columns:

| Column | Data Type |
|---|---|
| id | INT, Primary Key, Auto Increment |
| name | VARCHAR(100) |
| email | VARCHAR(150), Unique |
| department | VARCHAR(100) |
| designation | VARCHAR(100) |
| salary | DECIMAL(10,2) |
| created_at | TIMESTAMP |

The MySQL data is stored in a Docker named volume to persist across container restarts.

## 8. API Examples

### Get all employees

```bash
curl http://localhost:5000/api/employees
```

### Get employee by ID

```bash
curl http://localhost:5000/api/employees/1
```

### Create employee

```bash
curl -X POST http://localhost:5000/api/employees \
-H "Content-Type: application/json" \
-d '{
  "name": "John Doe",
  "email": "john@example.com",
  "department": "IT",
  "designation": "DevOps Engineer",
  "salary": 60000
}'
```

### Update employee

```bash
curl -X PUT http://localhost:5000/api/employees/1 \
-H "Content-Type: application/json" \
-d '{
  "name": "John Doe",
  "email": "john@example.com",
  "department": "IT",
  "designation": "Senior DevOps Engineer",
  "salary": 70000
}'
```

### Delete employee

```bash
curl -X DELETE http://localhost:5000/api/employees/1
```

## 9. Planned Implementation Roadmap

1. Complete and verify backend CRUD APIs.
2. Develop the React frontend.
3. Integrate the frontend, backend, and MySQL database.
4. Containerize the application using Docker.
5. Configure Docker Compose for local multi-container deployment.
6. Implement Jenkins CI/CD pipelines.
7. Integrate SonarQube code-quality analysis.
8. Integrate Trivy vulnerability scanning.
9. Provision AWS infrastructure using Terraform.
10. Build and push Docker images to Amazon ECR.
11. Deploy the application to Amazon EKS.
12. Configure Kubernetes manifests and Helm charts.
13. Implement GitOps using Argo CD.
14. Configure Prometheus and Grafana monitoring.
15. Integrate AWS CloudWatch monitoring and alerting.

## 10. Security Best Practices

- Never commit `.env` files, passwords, AWS access keys, private SSH keys, or certificates.
- Keep Terraform state and plan files out of Git.
- Use IAM roles and least-privilege permissions for AWS resources.
- Use secure secrets management for application credentials.
- Use TLS and trusted authentication configuration for production database connections.
- Scan application images and dependencies for vulnerabilities.

## 11. AWS Cost Management

This project uses AWS pay-as-you-go services during later deployment stages.

To manage costs:

- Provision resources only when required.
- Monitor AWS billing and usage.
- Avoid leaving unused EC2 instances, NAT Gateways, load balancers, and EKS clusters running.
- Destroy temporary infrastructure after testing when appropriate.
- Preserve required data and Terraform state securely.

## 12. Project Objective

The objective is to build a practical, portfolio-ready project demonstrating the complete DevOps lifecycle:

**Development → Version Control → Containerization → CI/CD → Infrastructure as Code → Cloud Deployment → GitOps → Security → Monitoring**

This project is intended to demonstrate practical AWS DevOps engineering skills through hands-on implementation.
