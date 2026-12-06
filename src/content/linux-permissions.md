# File permissions and users

Every file has an owner, a group, and three permission sets: **user (u)**, **group (g)** and **others (o)**. Each set can allow **read (r)**, **write (w)** and **execute (x)**.

## Reading `ls -l`

```bash
-rwxr-x--- 1 maroof devs 198 Mar  3 10:05 deploy.sh
```

- `-` is a regular file (`d` would be a directory, `l` a symbolic link)
- `rwx` for the owner, `r-x` for the group, `---` for everyone else

## Numeric and symbolic modes

Numeric: read = 4, write = 2, execute = 1. Add them per set.

```bash
chmod 750 deploy.sh      # rwx r-x ---
chmod 644 notes.txt      # rw- r-- r--
```

Symbolic:

```bash
chmod u+x deploy.sh      # add execute for the owner
chmod g-w shared.txt     # remove write for the group
chmod o= secret.txt      # remove all access for others
```

## Ownership

```bash
chown maroof file.txt          # change owner
chown maroof:devs file.txt     # change owner and group
chgrp devs file.txt            # change group only
```

## Users, groups and sudo

- `whoami`, `id` and `groups` show who you are and which groups you belong to.
- `sudo <command>` runs a single command with administrator rights. Use it deliberately.
- Basic user management: `adduser`, `usermod -aG`, `passwd`.

## What I practice

- Making a script executable and running it
- Reading permission strings without looking them up
- Understanding why a command fails with "Permission denied"
