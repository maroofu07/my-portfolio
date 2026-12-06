export const dockerfileExample = `FROM eclipse-temurin:21-jre

WORKDIR /app

COPY target/app.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]`;

export const composeExample = `services:
  app:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://db:3306/appdb
      SPRING_DATASOURCE_USERNAME: app
      SPRING_DATASOURCE_PASSWORD: \${DB_PASSWORD}
    depends_on:
      - db

  db:
    image: mysql:8
    environment:
      MYSQL_DATABASE: appdb
      MYSQL_USER: app
      MYSQL_PASSWORD: \${DB_PASSWORD}
      MYSQL_ROOT_PASSWORD: \${DB_ROOT_PASSWORD}
    volumes:
      - db-data:/var/lib/mysql

volumes:
  db-data:`;

export const containerLifecycle = [
  { step: 'Image', text: 'A read-only template built from a Dockerfile.' },
  { step: 'Create', text: 'docker create / run makes a container from the image.' },
  { step: 'Running', text: 'The process starts in an isolated environment.' },
  { step: 'Stopped', text: 'docker stop ends the process; data in the writable layer remains.' },
  { step: 'Removed', text: 'docker rm deletes the container. Volumes can outlive it.' },
];

export const awsStack = [
  { label: 'Internet', note: 'Incoming user traffic' },
  { label: 'Security Group', note: 'Virtual firewall: allows only the ports you open (e.g. 443, 22)' },
  { label: 'EC2 Instance', note: 'A virtual server in the cloud' },
  { label: 'Docker Container', note: 'Packages the app and its runtime' },
  { label: 'Spring Boot Application', note: 'Serves the REST API' },
  { label: 'MySQL Database', note: 'Persistent data store' },
];

export const awsServices = [
  { name: 'EC2', role: 'Virtual servers you can run applications and containers on.' },
  { name: 'IAM', role: 'Controls who and what can access which AWS resources, using users, roles and policies.' },
  { name: 'VPC', role: 'A private virtual network where subnets, routing and gateways are defined.' },
  { name: 'S3', role: 'Object storage for files such as backups, assets and build artifacts.' },
  { name: 'Security Groups', role: 'Stateful firewall rules attached to instances, controlling inbound and outbound traffic.' },
];

export const cicdStages = [
  'Developer',
  'GitHub Repository',
  'GitHub Actions',
  'Build',
  'Test',
  'Docker Image',
  'Deployment Target',
];

export const workflowExample = `name: ci

on:
  push:
    branches: [main]
  pull_request:

jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 21
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
          cache: maven

      - name: Build and test
        run: mvn --batch-mode verify

      - name: Build Docker image
        run: docker build -t demo-app:\${{ github.sha }} .`;
