/** Linux learning data: reference by topic and a safe, simulated command playground. */

export interface CommandRef {
  cmd: string;
  desc: string;
}
export interface CommandTopic {
  title: string;
  commands: CommandRef[];
}

export const commandTopics: CommandTopic[] = [
  {
    title: 'Navigation and files',
    commands: [
      { cmd: 'pwd', desc: 'print the current directory' },
      { cmd: 'ls', desc: 'list directory contents' },
      { cmd: 'cd', desc: 'change directory' },
      { cmd: 'mkdir', desc: 'create a directory' },
      { cmd: 'touch', desc: 'create an empty file or update its timestamp' },
      { cmd: 'cp', desc: 'copy files and directories' },
      { cmd: 'mv', desc: 'move or rename' },
      { cmd: 'rm', desc: 'remove files (careful: no recycle bin)' },
    ],
  },
  {
    title: 'Reading and searching',
    commands: [
      { cmd: 'cat', desc: 'print a file' },
      { cmd: 'less', desc: 'page through a file' },
      { cmd: 'head / tail', desc: 'first or last lines (tail -f follows a log)' },
      { cmd: 'grep', desc: 'search text with patterns' },
      { cmd: 'find', desc: 'search for files by name, type or time' },
      { cmd: 'which / whereis', desc: 'locate a command' },
      { cmd: 'file', desc: 'identify a file type' },
      { cmd: 'man', desc: 'read the manual page' },
      { cmd: 'history / clear', desc: 'shell history; clear the screen' },
    ],
  },
  {
    title: 'Permissions and users',
    commands: [
      { cmd: 'chmod', desc: 'change permissions' },
      { cmd: 'chown / chgrp', desc: 'change owner or group' },
      { cmd: 'sudo', desc: 'run one command as administrator' },
    ],
  },
  {
    title: 'Packages (APT)',
    commands: [
      { cmd: 'apt update', desc: 'refresh the package index' },
      { cmd: 'apt upgrade', desc: 'upgrade installed packages' },
      { cmd: 'apt install', desc: 'install a package' },
      { cmd: 'apt remove', desc: 'remove a package' },
    ],
  },
  {
    title: 'Processes and services',
    commands: [
      { cmd: 'ps / top / htop', desc: 'inspect running processes' },
      { cmd: 'kill / killall', desc: 'stop processes by ID or name' },
      { cmd: 'systemctl', desc: 'manage services' },
      { cmd: 'journalctl', desc: 'read service logs' },
    ],
  },
  {
    title: 'Disk and system',
    commands: [
      { cmd: 'df / du', desc: 'disk space by filesystem / by directory' },
      { cmd: 'free', desc: 'memory usage' },
      { cmd: 'uname / uptime', desc: 'kernel info; how long the system has been up' },
      { cmd: 'lsblk / mount', desc: 'block devices; mounted filesystems' },
    ],
  },
  {
    title: 'Networking',
    commands: [
      { cmd: 'ip', desc: 'addresses and routes' },
      { cmd: 'ping', desc: 'check reachability' },
      { cmd: 'curl / wget', desc: 'make HTTP requests / download files' },
      { cmd: 'ss / netstat', desc: 'listening ports and connections' },
    ],
  },
  {
    title: 'Text processing',
    commands: [
      { cmd: '| > >> 2>', desc: 'pipes and redirection' },
      { cmd: 'sort / uniq', desc: 'order lines; collapse duplicates' },
      { cmd: 'cut / tr', desc: 'select columns; translate characters' },
      { cmd: 'sed / awk', desc: 'basic stream editing and field processing' },
      { cmd: 'tar / gzip', desc: 'archives and compression' },
    ],
  },
];

export interface PlaygroundCommand {
  cmd: string;
  does: string;
  output: string;
  useful: string;
}

/** Everything below is simulated, static text. Nothing is executed. */
export const playground: PlaygroundCommand[] = [
  { cmd: 'pwd', does: 'Prints the absolute path of the directory you are in.', output: '/home/maroof/projects/demo-app', useful: 'When you are lost in a deep directory tree, or before running a relative-path command.' },
  { cmd: 'whoami', does: 'Prints the user name of the current account.', output: 'maroof', useful: 'To confirm whether you are root or a regular user before changing system files.' },
  {
    cmd: 'ls -la',
    does: 'Lists all files, including hidden ones, with permissions, owner, size and modification time.',
    output: `total 24
drwxr-xr-x 4 maroof maroof 4096 Mar  3 10:12 .
drwxr-xr-x 9 maroof maroof 4096 Mar  3 09:58 ..
-rw-r--r-- 1 maroof maroof  412 Mar  3 10:01 Dockerfile
-rwxr-xr-x 1 maroof maroof  198 Mar  3 10:05 deploy.sh
drwxr-xr-x 3 maroof maroof 4096 Mar  3 10:12 src`,
    useful: 'To inspect permissions (for example a script missing the execute bit) and spot hidden config files.',
  },
  { cmd: 'cd /var/log', does: 'Changes the working directory to /var/log, where many system logs live.', output: '(no output on success)', useful: 'Moving to where the logs are before reading them with tail or grep.' },
  { cmd: 'mkdir -p demo/logs', does: 'Creates a directory, and any missing parent directories with -p.', output: '(no output on success)', useful: 'Setting up a project folder structure in one command.' },
  {
    cmd: 'cat notes.txt',
    does: 'Prints the contents of a file to the terminal.',
    output: `learn: chmod, grep, systemctl
todo: write a backup script`,
    useful: 'Quickly reading short files such as configs and notes.',
  },
  {
    cmd: 'grep -n "ERROR" app.log',
    does: 'Searches a file for lines containing ERROR and shows their line numbers.',
    output: `42:2024-03-03 10:14:07 ERROR Failed to connect to database
97:2024-03-03 10:21:55 ERROR Timeout calling payment service`,
    useful: 'Finding failures in an application log without reading the whole file.',
  },
  {
    cmd: 'find . -name "*.log"',
    does: 'Searches the current directory tree for files whose names end in .log.',
    output: `./logs/app.log
./logs/access.log`,
    useful: 'Locating files when you do not remember where they are.',
  },
  {
    cmd: 'chmod 750 deploy.sh',
    does: 'Gives the owner read, write and execute (7), the group read and execute (5), and others nothing (0).',
    output: `$ ls -l deploy.sh
-rwxr-x--- 1 maroof maroof 198 Mar  3 10:05 deploy.sh`,
    useful: 'Making a script executable while keeping it private.',
  },
  { cmd: 'uname -a', does: 'Shows the kernel name, version, hostname and architecture.', output: 'Linux dev-box 6.5.0-generic #1 SMP x86_64 GNU/Linux', useful: 'To check the OS and architecture before downloading binaries or building images.' },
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
    useful: 'To check whether a JVM or container is short of memory.',
  },
  { cmd: 'uptime', does: 'Shows how long the system has been running and the load averages.', output: ' 10:32:01 up 3 days,  4:11,  1 user,  load average: 0.12, 0.20, 0.18', useful: 'A quick look at whether the machine was recently rebooted or is under load.' },
  {
    cmd: 'ps aux | grep java',
    does: 'Lists processes and keeps only the lines that mention java. The pipe (|) sends one command\'s output into the next.',
    output: `maroof   812  1.4  6.2 4123400 241000 ?  Sl  09:41  0:31 java -jar app.jar`,
    useful: 'To find the process ID of an application before stopping it with kill.',
  },
  {
    cmd: 'systemctl status nginx',
    does: 'Shows whether a service is running, since when, and its most recent log lines.',
    output: `● nginx.service - A high performance web server
     Loaded: loaded (/lib/systemd/system/nginx.service; enabled)
     Active: active (running) since Sun 2024-03-03 09:00:12 UTC; 1h 32min ago`,
    useful: 'First step when a service seems down. Follow up with journalctl -u <service>.',
  },
  {
    cmd: 'ping -c 2 example.com',
    does: 'Sends two ICMP echo requests to check that a host is reachable and how long the round trip takes.',
    output: `PING example.com (93.184.216.34) 56(84) bytes of data.
64 bytes from 93.184.216.34: icmp_seq=1 ttl=56 time=24.1 ms
64 bytes from 93.184.216.34: icmp_seq=2 ttl=56 time=23.8 ms`,
    useful: 'Checking basic connectivity and whether DNS resolves a name.',
  },
  {
    cmd: 'curl -I https://example.com',
    does: 'Requests only the HTTP response headers from a URL.',
    output: `HTTP/2 200
content-type: text/html; charset=UTF-8
cache-control: max-age=604800`,
    useful: 'Checking that a web service answers and what status code it returns.',
  },
  {
    cmd: 'tar -czf backup.tar.gz logs/',
    does: 'Creates (c) a gzip-compressed (z) archive file (f) from the logs/ directory.',
    output: '(no output on success)',
    useful: 'Bundling files for backup or transfer.',
  },
  {
    cmd: 'sort names.txt | uniq -c',
    does: 'Sorts the lines, then counts how many times each distinct line appears.',
    output: `      2 alice
      1 bob
      3 carol`,
    useful: 'Counting occurrences, for example repeated IP addresses in a log.',
  },
];
