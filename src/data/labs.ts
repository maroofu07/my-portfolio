export interface LinuxCommand {
  cmd: string;
  does: string;
  output: string;
  useful: string;
}

export const linuxCommands: LinuxCommand[] = [
  {
    cmd: 'pwd',
    does: 'Prints the absolute path of the directory you are currently in.',
    output: '/home/maroof/projects/demo-app',
    useful: 'When you are lost in a deep directory tree, or before running a relative-path command in a script.',
  },
  {
    cmd: 'whoami',
    does: 'Prints the user name of the account running the shell.',
    output: 'maroof',
    useful: 'To confirm whether you are root or a regular user before changing system files or services.',
  },
  {
    cmd: 'ls -la',
    does: 'Lists all files, including hidden ones, with permissions, owner, size and modification time.',
    output: `total 24
drwxr-xr-x 4 maroof maroof 4096 Mar  3 10:12 .
drwxr-xr-x 9 maroof maroof 4096 Mar  3 09:58 ..
-rw-r--r-- 1 maroof maroof  412 Mar  3 10:01 Dockerfile
-rwxr-xr-x 1 maroof maroof  198 Mar  3 10:05 deploy.sh
drwxr-xr-x 3 maroof maroof 4096 Mar  3 10:12 src`,
    useful: 'To inspect file permissions (for example a script that is missing the execute bit) and spot hidden config files.',
  },
  {
    cmd: 'uname -a',
    does: 'Shows the kernel name, version, hostname and architecture.',
    output: 'Linux dev-box 6.5.0-generic #1 SMP x86_64 GNU/Linux',
    useful: 'To check which OS and architecture you are on before downloading binaries or building images.',
  },
  {
    cmd: 'df -h',
    does: 'Reports disk space used and available for each mounted filesystem in human-readable units.',
    output: `Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        40G   14G   24G  37% /
tmpfs           1.9G     0  1.9G   0% /dev/shm`,
    useful: 'When a build or container fails with "no space left on device".',
  },
  {
    cmd: 'free -h',
    does: 'Shows total, used and free memory and swap.',
    output: `               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       1.2Gi       1.1Gi        24Mi       1.5Gi       2.4Gi
Swap:          1.0Gi          0B       1.0Gi`,
    useful: 'To check whether a JVM or container is running short of memory.',
  },
  {
    cmd: 'ps aux',
    does: 'Lists every running process with its owner, CPU and memory use, and the command that started it.',
    output: `USER   PID %CPU %MEM    VSZ   RSS TTY  STAT START  TIME COMMAND
root     1  0.0  0.1 167936 11400 ?    Ss   09:00  0:02 /sbin/init
maroof 812  1.4  6.2 4123400 241000 ? Sl   09:41  0:31 java -jar app.jar`,
    useful: 'To find the process ID of a hung application before stopping it with kill.',
  },
];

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
