# Linux networking

## Commands

```bash
ip addr                 # network interfaces and IP addresses
ip route                # routing table
ping -c 4 example.com   # is a host reachable?
curl -I https://example.com   # fetch only the HTTP headers
wget https://example.com/file.zip   # download a file
ss -tulpn               # listening TCP/UDP sockets and their processes
netstat -tulpn          # older equivalent of ss
```

## Fundamentals

- **DNS** turns names such as `example.com` into IP addresses. `nslookup` and `dig` help inspect it.
- **Ports** identify a service on a host: 22 (SSH), 80 (HTTP), 443 (HTTPS), 3306 (MySQL), 8080 (a common Spring Boot port).
- **Protocols**: TCP is connection-oriented and reliable, UDP is connectionless.

## SSH and remote access

```bash
ssh user@server-ip
ssh -i ~/.ssh/key.pem user@server-ip
scp file.txt user@server-ip:/home/user/
```

Key-based login is safer than passwords. A private key must never be shared or committed.

## A simple troubleshooting order

1. Is the interface up and does it have an address? (`ip addr`)
2. Can I reach the gateway or a known host? (`ping`)
3. Does the name resolve? (`nslookup`, `dig`)
4. Is the service listening on the expected port? (`ss -tulpn`)
5. Does the application answer? (`curl -I http://localhost:8080`)
6. Is a firewall or security group blocking the port?
