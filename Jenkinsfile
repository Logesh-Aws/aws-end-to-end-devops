
pipeline {
    agent any

    options {
        timestamps()
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Frontend Lint and Build') {
            steps {
                sh '''
                    docker build \
                    --target build \
                    --tag employiq-frontend-ci:${BUILD_NUMBER} \
                    ./app/frontend
                '''
            }
        }

        stage('Build Backend Docker Image') {
            steps {
                sh '''
                    docker build \
                    --tag employiq-backend:${BUILD_NUMBER} \
                    ./app/backend
                '''
            }
        }

        stage('Build Frontend Docker Image') {
            steps {
                sh '''
                    docker build \
                    --tag employiq-frontend:${BUILD_NUMBER} \
                    ./app/frontend
                '''
            }
        }

        stage('Push Images to Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DOCKERHUB_USERNAME',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x
                        set -eu

                        echo "$DOCKERHUB_TOKEN" | docker login \
                            --username "$DOCKERHUB_USERNAME" \
                            --password-stdin

                        trap 'docker logout >/dev/null 2>&1 || true' EXIT

                        docker tag employiq-backend:${BUILD_NUMBER} \
                            logesh0214/employiq-backend:${BUILD_NUMBER}

                        docker tag employiq-backend:${BUILD_NUMBER} \
                            logesh0214/employiq-backend:latest

                        docker tag employiq-frontend:${BUILD_NUMBER} \
                            logesh0214/employiq-frontend:${BUILD_NUMBER}

                        docker tag employiq-frontend:${BUILD_NUMBER} \
                            logesh0214/employiq-frontend:latest

                        docker push logesh0214/employiq-backend:${BUILD_NUMBER}
                        docker push logesh0214/employiq-backend:latest

                        docker push logesh0214/employiq-frontend:${BUILD_NUMBER}
                        docker push logesh0214/employiq-frontend:latest
                    '''
                }
            }
        }

        stage('Deploy Application') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DOCKERHUB_USERNAME',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    ),
                    usernamePassword(
                        credentialsId: 'employiq-db-creds',
                        usernameVariable: 'DB_USER',
                        passwordVariable: 'DB_PASSWORD'
                    )
                ]) {
                    sh '''
                        set +x
                        set -eu

                        export IMAGE_TAG="${BUILD_NUMBER}"
                        export DB_NAME="employee_db"

                        PROJECT="aws-end-to-end-devops"
                        COMPOSE_FILE="compose.deploy.yaml"
                        NETWORK="aws-end-to-end-devops_app-network"

                        echo "Checking existing database container..."

                        MYSQL_BEFORE=$(docker inspect \
                            --format '{{.Id}}' devops-employee-mysql)

                        MYSQL_HEALTH=$(docker inspect \
                            --format '{{.State.Health.Status}}' \
                            devops-employee-mysql)

                        if [ "$MYSQL_HEALTH" != "healthy" ]; then
                            echo "MySQL is not healthy. Deployment aborted."
                            exit 1
                        fi

                        docker network inspect "$NETWORK" >/dev/null

                        echo "Logging into Docker Hub..."

                        echo "$DOCKERHUB_TOKEN" | docker login \
                            --username "$DOCKERHUB_USERNAME" \
                            --password-stdin

                        trap 'docker logout >/dev/null 2>&1 || true' EXIT

                        echo "Validating deployment configuration..."

                        docker compose \
                            -p "$PROJECT" \
                            -f "$COMPOSE_FILE" \
                            config --quiet

                        echo "Pulling published images..."

                        docker compose \
                            -p "$PROJECT" \
                            -f "$COMPOSE_FILE" \
                            pull backend frontend

                        echo "Deploying backend and frontend..."

                        docker compose \
                            -p "$PROJECT" \
                            -f "$COMPOSE_FILE" \
                            up -d --no-build --no-deps \
                            --force-recreate backend frontend

                        echo "Verifying application containers..."

                        for container in \
                            devops-employee-backend \
                            devops-employee-frontend
                        do
                            RUNNING=$(docker inspect \
                                --format '{{.State.Running}}' "$container")

                            if [ "$RUNNING" != "true" ]; then
                                echo "$container is not running!"
                                exit 1
                            fi
                        done

                        echo "Testing frontend..."

                        docker exec devops-employee-frontend \
                            wget -q --spider http://127.0.0.1/

                        echo "Testing backend API through Nginx..."

                        API_RESPONSE=$(docker exec \
                            devops-employee-frontend \
                            wget -qO- http://127.0.0.1/api/employees)

                        printf '%s' "$API_RESPONSE" | grep -q '"id"'

                        MYSQL_AFTER=$(docker inspect \
                            --format '{{.Id}}' devops-employee-mysql)

                        if [ "$MYSQL_BEFORE" != "$MYSQL_AFTER" ]; then
                            echo "ERROR: MySQL container was unexpectedly replaced!"
                            exit 1
                        fi

                        echo "MySQL container remains unchanged."
                        echo "Frontend and backend deployment verified."
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'EmployIQ CI/CD pipeline and deployment completed successfully!'
        }

        failure {
            echo 'EmployIQ pipeline failed. Check the failed stage and console output.'
        }
    }
}

