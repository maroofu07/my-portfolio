# Linux learning path

I recently started learning Linux and I am actively practicing it. This page shows the topics I am working through, not a claim of server administration experience.

## 1. Fundamentals

- Linux architecture and distributions
- The filesystem hierarchy (`/etc`, `/var`, `/home`, `/usr`, `/tmp`)
- Absolute and relative paths, hidden files, file types
- Environment variables, standard input, output and error

## 2. Everyday commands

- Navigating and managing files: `pwd`, `ls`, `cd`, `mkdir`, `touch`, `cp`, `mv`, `rm`
- Reading files: `cat`, `less`, `head`, `tail`
- Searching: `grep`, `find`, `which`, `whereis`, `file`, `man`

## 3. Permissions and users

- `chmod`, `chown`, `chgrp`, `sudo`
- Numeric and symbolic modes

## 4. Packages, processes and services

- APT: `apt update`, `apt upgrade`, `apt install`, `apt remove`
- `ps`, `top`, `kill`, `systemctl`, `journalctl`

## 5. Disk, memory and networking

- `df`, `du`, `free`, `uname`, `uptime`, `lsblk`, `mount`
- `ip`, `ping`, `curl`, `wget`, `ss`, SSH basics

## 6. Text processing and Bash

- Pipes and redirection, `sort`, `uniq`, `cut`, `tr`, basic `sed` and `awk`
- Variables and simple Bash scripts

## 7. Other practical topics

- Symbolic links, `tar` and `gzip`, cron jobs, log inspection
- Understanding how server directories are laid out

## Where this leads

Linux is the base for the Docker, CI/CD and cloud topics in the `devops/` folder.
