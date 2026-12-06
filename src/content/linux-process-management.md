# Process and service management

## Inspecting processes

```bash
ps aux | grep java      # find a running Java process
top                     # live view of CPU and memory use
htop                    # friendlier interactive version (needs installing)
```

## Stopping processes

```bash
kill 812                # ask process 812 to terminate (SIGTERM)
kill -9 812             # force kill (last resort)
killall java            # terminate by name
```

## Background jobs

```bash
sleep 300 &             # run in the background
jobs                    # list background jobs
fg %1                   # bring job 1 to the foreground
nohup ./app.sh &        # keep running after the terminal closes
```

## Services with systemd

```bash
systemctl status nginx
sudo systemctl start nginx
sudo systemctl stop nginx
sudo systemctl restart nginx
sudo systemctl enable nginx     # start at boot
```

## Reading logs

```bash
journalctl -u nginx -n 50       # last 50 lines for one service
journalctl -u nginx -f          # follow new lines
journalctl --since "1 hour ago"
```

## What I practice

- Finding what is using CPU, memory or a port
- Starting, stopping and checking a service, then reading its logs when it fails
- Understanding the difference between a foreground process, a background job and a service
