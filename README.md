# AWS End-to-End DevOps Project

An end-to-end DevOps portfolio project that demonstrates how to build, containerize, automate, deploy, and monitor a three-tier application on AWS.

## Project Overview

The application is an Employee Management System with three tiers:

- **Frontend:** React
- **Backend:** Node.js and Express REST API
- **Database:** MySQL

The project is being developed incrementally, beginning with local application development and progressing toward AWS deployment and DevOps automation.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Source control | Git, GitHub |
| Containers | Docker, Docker Compose |
| CI/CD | Jenkins |
| Code quality | SonarQube |
| Security scanning | Trivy |
| Infrastructure as Code | Terraform |
| Container registry | Amazon ECR |
| Orchestration | Kubernetes, Amazon EKS, Helm |
| GitOps | Argo CD |
| Monitoring | Prometheus, Grafana, Amazon CloudWatch |

## Repository Structure

```text
aws-end-to-end-devops/
├── app/
│   ├── frontend/
│   └── backend/
│       ├── src/
│       │   ├── config/
│       │   ├── controllers/
│       │   ├── routes/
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

## Development Environment

The local development environment uses Windows with Ubuntu on WSL2.

| Component | Current setup |
|---|---|
| Operating environment | Ubuntu on WSL2 |
| Node.js | 24.23.0 (managed with NVM 0.40.3) |
| npm | 11.21.3 |
| Docker CLI | 29.1.3 |
| Docker Desktop Engine | 29.10.1 |
| Docker Compose | 5.8.1 |
| Git | GitHub repository connected using SSH |

Docker Engine connectivity was verified using `docker info` and `docker run hello-world`.

## Current Development Progress

### Completed

- Created the GitHub repository and configured SSH authentication.
- Created the project directory structure.
- Configured the Ubuntu WSL2 development environment.
- Installed Node.js 24 using NVM.
- Configured Docker Desktop WSL2 integration.
- Verified Docker Engine and Docker Compose.
- Initialized the Node.js backend project.
- Installed Express, mysql2, cors, dotenv, and nodemon.
- Created the initial backend source folders and files.

### In Progress

- Implementing and verifying the Express backend server and health-check endpoint.
- Investigating which process owns local port 5000 so the new backend can be tested separately from another existing project.

### Planned

- Complete employee REST APIs (create, read, update, delete).
- Configure MySQL connectivity and database schema.
- Develop the React frontend.
- Integrate and test the frontend, backend, and database locally.
- Containerize the application using Docker and Docker Compose.
- Add Jenkins CI/CD pipelines.
- Add SonarQube code-quality checks and Trivy security scans.
- Provision AWS infrastructure using Terraform.
- Push application images to Amazon ECR.
- Deploy to Amazon EKS using Kubernetes and Helm.
- Implement Argo CD GitOps.
- Add Prometheus, Grafana, and CloudWatch monitoring.

## Run the Backend Locally

From the repository root:

```bash
cd app/backend
npm install
npm run dev
```

The development script uses Nodemon to restart the server when source files change.

> The backend endpoint and database integration are still under development. Verify the health-check endpoint against this project's server before treating it as operational.

## Security Notes

- Do not commit `.env` files, AWS credentials, access-key CSV files, private SSH keys, `.pem` files, or other secrets.
- Keep Terraform state and plan files out of source control unless a secure, deliberate state-management approach is configured.
- Use IAM roles and least-privilege permissions for AWS workloads.
- Store application secrets in an appropriate secrets-management service rather than in source code.

## AWS Cost Awareness

AWS resources can incur charges. Create infrastructure only when needed, monitor costs, and destroy temporary resources after testing when appropriate. Preserve any resources or data that must remain.

## Project Goal

Build a practical, portfolio-ready project demonstrating the DevOps lifecycle: application development, version control, containerization, CI/CD, infrastructure provisioning, cloud deployment, GitOps, security, and monitoring.
