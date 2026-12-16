import { HOME, initialTree, type VNode, type Who } from './vfs';

export interface Proc {
  pid: number;
  ppid: number;
  user: string;
  cpu: string;
  mem: string;
  vsz: number;
  rss: number;
  tty: string;
  stat: string;
  start: string;
  time: string;
  cmd: string;
  /** Service this process belongs to (so systemctl stop can remove it). */
  svc?: string;
}

export type ServiceName = 'nginx' | 'ssh' | 'cron';

export interface JournalLine {
  unit: string;
  time: string;
  line: string;
}

export interface LabState {
  root: VNode;
  cwd: string;
  prev: string;
  history: string[];
  procs: Proc[];
  active: Record<ServiceName, boolean>;
  enabled: Record<ServiceName, boolean>;
  journal: JournalLine[];
  /** Facts about what has happened, used by the challenges (e.g. "cat:/home/maroof/projects/a.txt"). */
  events: Set<string>;
  clock: number;
  nextPid: number;
}

const P = (pid: number, ppid: number, user: string, cpu: string, mem: string, vsz: number, rss: number, tty: string, stat: string, start: string, time: string, cmd: string, svc?: string): Proc => ({ pid, ppid, user, cpu, mem, vsz, rss, tty, stat, start, time, cmd, svc });

export function initialState(): LabState {
  return {
    root: initialTree(),
    cwd: HOME,
    prev: HOME,
    history: [],
    procs: [
      P(1, 0, 'root', '0.0', '0.3', 167772, 11840, '?', 'Ss', '08:00', '0:02', '/sbin/init'),
      P(412, 1, 'root', '0.0', '0.2', 15440, 7936, '?', 'Ss', '08:00', '0:00', 'sshd: /usr/sbin/sshd -D', 'ssh'),
      P(455, 1, 'root', '0.0', '0.1', 8532, 3200, '?', 'Ss', '08:00', '0:00', '/usr/sbin/cron -f', 'cron'),
      P(688, 1, 'root', '0.0', '0.1', 11240, 4992, '?', 'Ss', '08:02', '0:00', 'nginx: master process /usr/sbin/nginx -g daemon on; master_process on;', 'nginx'),
      P(689, 688, 'www-data', '0.0', '0.1', 11932, 5632, '?', 'S', '08:02', '0:00', 'nginx: worker process', 'nginx'),
      P(1021, 412, 'maroof', '0.0', '0.1', 9428, 5120, 'pts/0', 'Ss', '10:00', '0:00', '-bash'),
      P(1187, 1021, 'maroof', '0.0', '0.0', 5476, 1024, 'pts/0', 'S', '10:21', '0:00', 'sleep 600'),
    ],
    active: { nginx: true, ssh: true, cron: true },
    enabled: { nginx: true, ssh: true, cron: true },
    journal: [
      { unit: 'ssh', time: '08:00:21', line: 'lab-server sshd[412]: Server listening on 0.0.0.0 port 22.' },
      { unit: 'cron', time: '08:00:22', line: 'lab-server cron[455]: (CRON) INFO (pidfile fd = 3)' },
      { unit: 'nginx', time: '08:02:10', line: 'lab-server systemd[1]: Starting nginx.service - A high performance web server and a reverse proxy server...' },
      { unit: 'nginx', time: '08:02:11', line: 'lab-server systemd[1]: Started nginx.service - A high performance web server and a reverse proxy server.' },
      { unit: 'nginx', time: '10:12:09', line: 'lab-server nginx[689]: 203.0.113.7 requested /missing: 404' },
    ],
    events: new Set(),
    clock: 0,
    nextPid: 2300,
  };
}

export const whoOf = (sudo: boolean): Who => (sudo ? 'root' : 'maroof');
