
pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                echo 'Fetching source code...'
                checkout scm
            }
        }

        stage('Verify Tools') {
            steps {
                bat 'git --version'
                bat 'node --version'
                bat 'npm --version'
            }
        }
        stage('Verify Jenkins Credentials') {
            steps {
                withCredentials([string(
                credentialsId: 'demo-api-token',
                variable: 'DEMO_API_TOKEN'
            )]) {
            bat '''
                if defined DEMO_API_TOKEN (
                    echo Credential received successfully!
                ) else (
                    exit /b 1
                )
                    '''
                }
            }
        }
        stage('Install Dependencies') {
            steps {
                echo 'Installing project dependencies...'
                bat 'npm ci'
            }
        }

        stage('Run Tests') {
    steps {
        echo 'Running automated tests...'

        withCredentials([string(
            credentialsId: 'mongodb-test-uri',
            variable: 'MONGODB_URI'
        )]) {
            bat 'npm test'
        }
    }
}
    }

    post {
        success {
            echo 'CI Pipeline completed successfully!'
        }

        failure {
            echo 'CI Pipeline failed. Check the console output.'
        }
    }
}
