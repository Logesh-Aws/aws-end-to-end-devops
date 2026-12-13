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
                    docker run --rm \
                    --user "$(id -u):$(id -g)" \
                    -v "$WORKSPACE/app/frontend:/app" \
                    -w /app \
                    node:22-alpine \
                    sh -c "npm ci && npm run lint && npm run build"
                '''
            }
        }

        stage('Build Backend Docker Image') {
            steps {
                sh '''
                    docker build \
                    -t employiq-backend:${BUILD_NUMBER} \
                    ./app/backend
                '''
            }
        }

        stage('Build Frontend Docker Image') {
            steps {
                sh '''
                    docker build \
                    -t employiq-frontend:${BUILD_NUMBER} \
                    ./app/frontend
                '''
            }
        }
    }

    post {
        success {
            echo 'EmployIQ CI pipeline completed successfully!'
        }

        failure {
            echo 'EmployIQ CI pipeline failed. Check the build logs.'
        }
    }
}
