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
