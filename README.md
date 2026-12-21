# EmployIQ – AWS-Hosted Production DevOps Platform

An end-to-end DevSecOps project that evolves the existing EmployIQ Employee Management application into a continuously running, production-style platform on AWS.

The project demonstrates the complete delivery and operations lifecycle:

**GitHub → Jenkins → quality and security checks → AWS CodeBuild → Amazon ECR → Argo CD → Amazon EKS → Amazon RDS**

The target environment is hosted on AWS. Day-to-day project work does **not** depend on WSL, a local Linux VM, a local Docker daemon, or a laptop running Jenkins. Source changes are made from Windows using VS Code or the GitHub web interface. AWS CloudShell, the AWS Console, and browser-based tools are used for cloud administration.

> **Implementation status:** This README describes the approved target architecture and migration plan. It does not claim that the production AWS infrastructure has already been provisioned. Each component will be marked as implemented only after deployment and verification.

---

## 1. Project overview

EmployIQ is a three-tier employee-management application:

| Tier | Technology | Responsibility |
|---|---|---|
| Frontend | React | Employee-management user interface |
| Backend | Node.js, Express.js | REST API and business logic |
| Database | MySQL | Employee data storage |

The existing application, Dockerfiles, Docker Compose configuration, Jenkins pipeline, and GitHub repository form the starting point. We will preserve and harden this work rather than rebuild the application.

### Project objectives

- Run the application continuously on AWS.
- Host CI/CD services on AWS rather than on a developer laptop.
- Provision AWS networking and compute using Terraform.
- Run the frontend and backend on Amazon EKS.
- Use Amazon RDS for managed, persistent MySQL storage.
- Automate image creation and publishing with Jenkins, AWS CodeBuild, and Amazon ECR.
- Use Argo CD and Helm for GitOps-based Kubernetes deployments.
- Implement security scanning, monitoring, alerting, backups, and recovery testing.
- Operate and troubleshoot the environment using AWS Console, CloudShell, and browser-based tools.

## 2. Target operating model

### Developer workstation

The developer uses:

- Windows 11.
- VS Code for editing source code.
- Git and GitHub for source control.
- A web browser for GitHub, AWS Console, Jenkins, Grafana, and the live application.

WSL and local Docker are not required for the production deployment workflow. The existing Docker Compose files remain available as a development/reference environment, but the live application runs on AWS.

### AWS-hosted platform

| Responsibility | Target platform |
|---|---|
| Source control | GitHub |
| CI/CD orchestration | Jenkins on AWS EC2 |
| Build execution | AWS CodeBuild |
| Code quality | SonarQube |
| Vulnerability scanning | Trivy |
| Container registry | Amazon ECR |
| Infrastructure as Code | Terraform |
| Kubernetes | Amazon EKS |
| Application packaging | Helm |
| GitOps deployment | Argo CD |
| Database | Amazon RDS for MySQL |
| Secret storage | AWS Secrets Manager |
| Application authentication | Amazon Cognito, with backend authorization |
| Metrics and dashboards | Prometheus and Grafana |
| Logs and AWS alarms | Amazon CloudWatch |
| Notifications | Amazon SNS |
| DNS and TLS | Amazon Route 53 and AWS Certificate Manager |
| Web protection | AWS WAF |
| Administrative access | AWS Console, CloudShell, and Systems Manager |

## 3. Target AWS architecture

The initial target region is **Asia Pacific (Mumbai), `ap-south-1`**. The region and availability-zone selections will be configurable in Terraform.

```mermaid
flowchart TD
    DEV["Developer on Windows<br/>VS Code / Browser"] --> GH["GitHub Repository"]
    GH -->|"Webhook"| JENKINS["AWS EC2<br/>Jenkins Controller"]
    JENKINS --> TEST["Tests, SonarQube<br/>and Trivy"]
    TEST --> CB["AWS CodeBuild<br/>Isolated Image Build"]
    CB --> ECR["Amazon ECR<br/>Immutable Image Tags"]
    ECR --> GITOPS["GitOps Configuration<br/>in GitHub"]
    GITOPS --> ARGO["Argo CD on EKS"]
    ARGO --> EKS["Amazon EKS<br/>Private Managed Nodes"]
    USERS["End Users"] --> R53["Route 53 / HTTPS"]
    R53 --> WAF["AWS WAF"]
    WAF --> ALB["Application Load Balancer"]
    ALB --> FE["React Frontend Pods"]
    FE --> BE["Node.js Backend Pods"]
    BE --> RDS["Amazon RDS MySQL<br/>Multi-AZ"]
    BE --> SM["AWS Secrets Manager"]
    EKS --> OBS["Prometheus / Grafana"]
    EKS --> CW["CloudWatch Logs and Metrics"]
    CW --> SNS["SNS Alerts"]
    TF["Terraform Pipeline"] --> VPC["VPC, IAM, EKS,<br/>RDS, ECR and Network"]
```

### Network architecture

The AWS VPC will span at least two Availability Zones.

| Network area | Components | Purpose |
|---|---|---|
| Public subnets | Application Load Balancer, NAT Gateways | Public ingress and controlled outbound connectivity |
| Private application subnets | EKS worker nodes | Run frontend and backend workloads without public node IPs |
| Private database subnets | RDS subnet group | Keep the database off the public internet |

Security groups will allow only the required application paths. The database will accept MySQL traffic only from the authorized application security group or approved private network path.

For the initial high-availability configuration, use one NAT Gateway per AZ. VPC endpoints will be evaluated for supported AWS services to reduce NAT data processing and egress costs.

### Kubernetes architecture

Amazon EKS will run the application on EC2 managed node groups in private subnets.

Initial application configuration:

- Frontend Deployment with at least two replicas.
- Backend Deployment with at least two replicas.
- ClusterIP Services for internal service communication.
- AWS Load Balancer Controller and Kubernetes Ingress for ALB integration.
- Helm charts for repeatable deployments.
- Horizontal Pod Autoscaler for application scaling.
- Pod Disruption Budgets and topology spread constraints.
- Liveness, readiness, and startup probes where appropriate.
- Resource requests and limits.
- Kubernetes RBAC and restricted service accounts.
- EKS Pod Identity for access to approved AWS services.

Replica counts and instance sizes are starting values. They will be confirmed by load testing and resource measurements.

### Database architecture

The live application will use Amazon RDS for MySQL rather than a MySQL pod in Kubernetes.

The target database configuration includes:

- Multi-AZ deployment for availability.
- Private DB subnets.
- Encryption at rest and in transit.
- Credentials stored in AWS Secrets Manager.
- Automated backups and point-in-time recovery.
- A documented backup restoration procedure.
- Application connection pooling, retry handling, and safe reconnection behavior.

The existing Docker MySQL database is the migration source. Its data and schema must be backed up and validated before any production cutover.

## 4. CI/CD and GitOps workflow

Jenkins is the CI/CD orchestrator and will run on AWS EC2. AWS CodeBuild will perform isolated build jobs so Docker image builds do not depend on a developer workstation or the Jenkins controller's Docker socket.

### Pipeline sequence

1. A developer commits and pushes a change to GitHub.
2. GitHub sends a secured webhook to AWS-hosted Jenkins.
3. Jenkins checks out the source and runs the pipeline.
4. Frontend and backend unit/integration tests execute.
5. SonarQube analysis runs and the quality gate is evaluated.
6. Trivy scans application dependencies, infrastructure configuration, and container images.
7. Jenkins starts an AWS CodeBuild job to build the required container image.
8. CodeBuild publishes versioned images to Amazon ECR.
9. The pipeline records the image digest/version in the GitOps deployment configuration.
10. Argo CD detects the desired-state change in Git.
11. Argo CD synchronizes the Helm release into Amazon EKS.
12. Deployment health checks verify the rollout.
13. A failed release is stopped and rolled back using the documented recovery procedure.

### CI/CD security

- Jenkins uses an EC2 instance profile with least-privilege permissions.
- CodeBuild uses its own scoped service role.
- No permanent AWS access keys are stored in source code or Jenkinsfiles.
- GitHub webhooks use a secret.
- Jenkins administrative access is restricted and protected with strong authentication and MFA through the selected identity/access configuration.
- Argo CD receives only the repository and cluster permissions it needs.
- Production deployment approval is required for changes designated as production releases.

Infrastructure provisioning will use a separate Terraform workflow with plan review and explicit approval before production apply or destroy operations.

## 5. Production security controls

Security is implemented across the application, pipeline, AWS account, network, and Kubernetes cluster.

### Application security

The current backend is a starting point and requires further hardening before public exposure:

- Implement authentication and server-side authorization.
- Enforce role-based access to employee and salary data.
- Validate and normalize API input.
- Add centralized error handling without exposing database errors or secrets.
- Use database connection pooling and safe connection recovery.
- Add rate limiting and appropriate CORS policy.
- Add security headers and request logging.
- Use verified TLS for RDS connections.
- Add audit events for sensitive operations.
- Add unit and integration tests for authorization and validation.

Amazon Cognito is the planned authentication provider. Backend authorization remains mandatory; hiding frontend controls is not a security boundary.

### AWS and Kubernetes security

- Least-privilege IAM roles and policies.
- EKS Pod Identity for workload access to AWS APIs.
- Private EKS worker nodes and private RDS networking.
- KMS encryption for supported storage and secrets.
- Secrets Manager for database credentials.
- ECR image scanning and lifecycle policies.
- Trivy vulnerability and IaC scanning.
- Kubernetes RBAC and restricted service accounts.
- Network policies where supported by the selected cluster networking configuration.
- CloudTrail for AWS API activity.
- AWS WAF for public application protection.
- TLS certificates managed through ACM.

Critical and high vulnerabilities will be evaluated through release gates and documented exception handling.

## 6. Monitoring, logging, and operations

| Tool | Operational responsibility |
|---|---|
| Prometheus | Kubernetes and application metrics |
| Grafana | Dashboards and operational visibility |
| CloudWatch | AWS metrics, EKS logs, application logs, and alarms |
| SNS | Operational notifications |
| CloudTrail | AWS API activity and audit history |
| k6 | Load and performance testing |
| Systems Manager | Secure EC2 administration and operational access |

Initial dashboards will cover:

- EKS node health and capacity.
- Pod availability, restarts, CPU, and memory.
- Deployment and replica status.
- Backend request rate, latency, and error rate.
- RDS availability, connections, CPU, and storage.
- Load balancer target health and request metrics.
- Jenkins and CodeBuild pipeline status.

CloudWatch log retention will initially be limited to 7–14 days where appropriate. Longer retention will be enabled only where operational, audit, or compliance needs justify its cost.

## 7. Reliability and production-readiness criteria

The project will not be called production-ready merely because the application is reachable.

The following tests must be performed and documented:

| Test | Acceptance criteria |
|---|---|
| Application deployment | Frontend and backend become healthy through the pipeline |
| Pod failure | Kubernetes replaces failed pods and service recovers |
| Node failure | Remaining capacity continues serving the application |
| Availability-zone resilience | Workloads remain available within the tested failure scenario |
| Database failover | Backend reconnects and resumes operation after the tested RDS failover |
| Rolling deployment | Healthy replicas continue serving during an update |
| Rollback | Previous known-good application version can be restored |
| Security gate | Release policy blocks prohibited vulnerability findings |
| Database backup | Backup restoration is demonstrated and validated |
| Performance | Load test results and resource limits are documented |
| Monitoring | Critical test failures generate the configured alarms |
| Disaster recovery | RTO and RPO are defined, documented, and tested |

Availability, latency, RTO, and RPO targets will be agreed before the final production-readiness review. They will not be presented as achieved until measured.

## 8. Infrastructure as Code and repository layout

Terraform is the source of truth for AWS infrastructure. Kubernetes application configuration is managed through Helm and GitOps.

Planned repository organization:

```text
aws-end-to-end-devops/
├── app/
│   ├── frontend/
│   └── backend/
├── docker/
│   └── mysql/
├── jenkins/
│   ├── Dockerfile
│   └── compose.yaml
├── Jenkinsfile
├── terraform/
│   ├── bootstrap/
│   ├── modules/
│   │   ├── networking/
│   │   ├── iam/
│   │   ├── ecr/
│   │   ├── eks/
│   │   ├── rds/
│   │   └── observability/
│   └── environments/
│       ├── staging/
│       └── production/
├── helm/
│   └── employee-app/
├── kubernetes/
│   └── addons/
├── gitops/
│   ├── staging/
│   └── production/
├── monitoring/
│   ├── prometheus/
│   └── grafana/
├── scripts/
├── documentation/
└── README.md
```

This is the target structure. Directories and modules will be added when their implementation begins; their presence in this diagram does not indicate that they are already deployed.

### Terraform state

- Store remote state in a dedicated, encrypted S3 bucket.
- Enable S3 native state locking with a compatible Terraform version.
- Enable versioning and restrict bucket access.
- Keep state, plan files, credentials, and secrets out of Git.
- Separate state and variables for staging and production.
- Require review and approval for production changes.
- Never run an unreviewed destroy against shared or production resources.

Any existing Terraform state bucket or locking resources must be inspected before migration or modification.

## 9. Development and deployment environments

The target operating model separates application development from cloud runtime.

| Activity | Where it happens |
|---|---|
| Edit application source | Windows VS Code or GitHub |
| Review and merge changes | GitHub |
| Trigger CI/CD | GitHub webhook |
| Run CI/CD orchestration | AWS EC2 Jenkins |
| Build container images | AWS CodeBuild |
| Store images | Amazon ECR |
| Provision infrastructure | Terraform pipeline |
| Deploy application | Argo CD and Helm |
| Operate Kubernetes | AWS Console and CloudShell |
| Administer EC2 | AWS Systems Manager |
| Access application | Public HTTPS endpoint |
| View health and metrics | Grafana and CloudWatch |

No WSL session, local Docker daemon, local Jenkins instance, or tunnel such as ngrok is required for the live AWS deployment workflow.

The existing Docker Compose setup remains useful as a reference and optional local development path. It is not the production runtime.

## 10. Cost-management strategy

The selected operating model is an always-on AWS environment, not an environment that is destroyed after each practice session.

The initial planning allowance is **approximately ₹72,000–₹79,000 per month**, including a provisional tax and usage buffer, with AWS-hosted Jenkins included. This is a budgeting estimate, not a fixed quote or a guarantee. Actual charges depend on instance sizes, RDS configuration, NAT data processing, load balancer usage, log ingestion, traffic, region pricing, and taxes.

Before provisioning, the complete design must be entered into the AWS Pricing Calculator and reviewed against the account's actual pricing.

Cost controls:

- Start with two appropriately sized EKS worker nodes and establish a measured baseline.
- Keep the Jenkins controller small; use CodeBuild for isolated build execution.
- Use ECR lifecycle policies to remove unneeded images while retaining release versions.
- Set CloudWatch log retention according to operational needs.
- Use VPC endpoints where they reduce NAT traffic costs.
- Set AWS Budgets and billing alerts before provisioning.
- Tag resources with project, environment, owner, and cost-center tags.
- Review Cost Explorer regularly.
- Avoid duplicate load balancers, idle test instances, unused EBS volumes, and unattached public IP addresses.
- Keep the application and database highly available; do not reduce availability controls without explicitly documenting the trade-off.

Recommended budget alerts are 50%, 80%, and 100% of the approved monthly budget. Alerts are notifications, not an automatic spending cap.

## 11. Implementation roadmap

Work will proceed in controlled phases. Each phase has an exit criterion and must be verified before the next production change.

| Phase | Work | Exit criterion |
|---|---|---|
| 0 | AWS account readiness, budget alerts, repository and current configuration audit | Access, billing guardrails, and migration baseline verified |
| 1 | Application hardening, authentication, authorization, validation, tests, and Docker image hardening | Application passes security and functional checks |
| 2 | AWS-hosted Jenkins and secure GitHub webhook integration | GitHub changes trigger AWS-hosted CI |
| 3 | Terraform state, VPC, IAM, networking, and security groups | Reviewed AWS foundation provisioned |
| 4 | ECR and Amazon EKS managed node groups | Healthy multi-AZ cluster |
| 5 | RDS provisioning and database migration | Data integrity and application connectivity verified |
| 6 | Helm, ALB Ingress, HTTPS, and application deployment | Application accessible through the AWS endpoint |
| 7 | CodeBuild, SonarQube, Trivy, ECR publishing, and Argo CD | Automated GitOps deployment verified |
| 8 | Prometheus, Grafana, CloudWatch, SNS, WAF, and CloudTrail | Monitoring and security controls verified |
| 9 | Load, scaling, failure, backup, restore, and rollback tests | Production-readiness evidence documented |

## 12. Existing project baseline

The repository already contains the following starting components:

- React frontend under `app/frontend`.
- Node.js and Express backend under `app/backend`.
- MySQL 8.4 Docker Compose configuration.
- Backend and frontend Dockerfiles.
- Jenkins configuration under `jenkins/`.
- Existing root-level `Jenkinsfile`.
- A Docker Compose deployment configuration.
- CRUD test script under `scripts/`.

The existing pipeline builds frontend and backend images, pushes them to Docker Hub, and deploys the application using Docker Compose. The target pipeline will progressively replace Docker Hub publishing with ECR and replace Compose-based live deployment with EKS and Argo CD.

### Migration safeguards

- Preserve the existing GitHub repository and application code.
- Do not delete the existing MySQL Docker volume during migration.
- Take and verify a database backup before migrating to RDS.
- Validate schema, employee records, and application behavior before cutover.
- Keep the existing deployment path available until the AWS deployment is verified.
- Do not remove old infrastructure or data until the replacement is tested and approved.
- Never commit credentials, database dumps containing real personal data, Terraform state, or private keys.

## 13. Useful application endpoints

The existing backend defines the following endpoints:

| Purpose | Method | Endpoint |
|---|---|---|
| Backend health | GET | `/health` |
| Database health | GET | `/db-health` |
| List employees | GET | `/api/employees` |
| Retrieve employee | GET | `/api/employees/:id` |
| Create employee | POST | `/api/employees` |
| Update employee | PUT | `/api/employees/:id` |
| Delete employee | DELETE | `/api/employees/:id` |

These endpoints are the current application baseline. Before public deployment, health-check behavior, authentication, authorization, validation, and error responses will be reviewed and updated as required.

## 14. Security rules

- Never commit AWS credentials, passwords, API tokens, private keys, or local environment files.
- Never expose RDS publicly.
- Do not use long-lived AWS access keys in Jenkins pipelines.
- Use IAM roles and least privilege.
- Store secrets in AWS Secrets Manager.
- Protect Jenkins, Argo CD, Grafana, and administrative endpoints.
- Restrict administrative access and require MFA where supported.
- Encrypt supported data stores and network connections.
- Scan dependencies, infrastructure configuration, and images.
- Use sanitized application errors and structured logs.
- Use synthetic or anonymized employee data in demonstrations unless authorized to use real data.

## 15. Project completion definition

The project will be considered complete when:

1. The existing application is deployed and continuously available through an AWS HTTPS endpoint.
2. Frontend and backend workloads run on Amazon EKS.
3. The application uses private, persistent Amazon RDS MySQL.
4. Terraform provisions the documented AWS infrastructure.
5. Jenkins and CodeBuild execute the approved CI pipeline.
6. Images are versioned and stored in ECR.
7. Argo CD deploys the desired application version from Git.
8. SonarQube and Trivy checks are integrated into release controls.
9. Prometheus, Grafana, CloudWatch, and SNS provide operational visibility.
10. Authentication, authorization, secrets, network, and IAM controls are verified.
11. Backup restoration, application rollback, scaling, and failure recovery are tested.
12. Architecture, operating procedures, cost assumptions, and test evidence are documented.

---

## Project principle

**One existing application. One continuously running AWS platform. A complete DevOps lifecycle.**

The project will evolve incrementally from the current repository. Infrastructure and application changes will be reviewed, deployed, measured, and documented. Production status will be claimed only after the corresponding implementation and verification are complete.
