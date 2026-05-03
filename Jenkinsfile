pipeline {
    agent any

    tools {
        maven 'Maven'   // must match the name configured in Jenkins > Global Tool Config
        jdk 'JDK17'     // must match the name configured in Jenkins > Global Tool Config
    }

    environment {
        COMPOSE_FILE = 'docker-compose.yml'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out source code...'
                checkout scm
            }
        }

        stage('Build All Services') {
            steps {
                echo 'Building all Maven modules...'
                sh 'mvn clean package -DskipTests'
            }
        }

        stage('Docker Build & Deploy') {
            steps {
                echo 'Building Docker images and starting containers...'
                sh 'docker compose -f ${COMPOSE_FILE} up --build -d'
            }
        }

        stage('Health Check') {
            steps {
                echo 'Waiting for services to start...'
                sleep(time: 30, unit: 'SECONDS')
                sh 'docker compose -f ${COMPOSE_FILE} ps'
            }
        }
    }

    post {
        success {
            echo '✅ AutoServe deployed successfully!'
        }
        failure {
            echo '❌ Build failed. Check logs above.'
            sh 'docker compose -f ${COMPOSE_FILE} logs --tail=50'
        }
    }
}