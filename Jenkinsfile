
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

                        BACKEND_IMAGE="$DOCKERHUB_USERNAME/employiq-backend"
                        FRONTEND_IMAGE="$DOCKERHUB_USERNAME/employiq-frontend"

                        echo "$DOCKERHUB_TOKEN" | docker login \
                            --username "$DOCKERHUB_USERNAME" \
                            --password-stdin

                        trap 'docker logout >/dev/null 2>&1 || true' EXIT

                        # Tag backend image
                        docker tag employiq-backend:${BUILD_NUMBER} \
                            "${BACKEND_IMAGE}:${BUILD_NUMBER}"

                        docker tag employiq-backend:${BUILD_NUMBER} \
                            "${BACKEND_IMAGE}:latest"

                        # Tag frontend image
                        docker tag employiq-frontend:${BUILD_NUMBER} \
                            "${FRONTEND_IMAGE}:${BUILD_NUMBER}"

                        docker tag employiq-frontend:${BUILD_NUMBER} \
                            "${FRONTEND_IMAGE}:latest"

                        # Push backend images
                        docker push "${BACKEND_IMAGE}:${BUILD_NUMBER}"
                        docker push "${BACKEND_IMAGE}:latest"

                        # Push frontend images
                        docker push "${FRONTEND_IMAGE}:${BUILD_NUMBER}"
                        docker push "${FRONTEND_IMAGE}:latest"

                        echo "Both application images pushed successfully!"
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'EmployIQ CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'EmployIQ CI/CD pipeline failed. Check the console output.'
        }
    }
}

