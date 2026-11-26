```bash PowerShell (admin)
# 1. WSL 2: the Linux kernel Docker Desktop runs on (reboot after)
wsl --install

# 2. Docker Desktop: https://www.docker.com/products/docker-desktop/
#    Settings → General → "Use the WSL 2 based engine" ✔

# 3. check (Docker Desktop must be running)
docker --version
docker compose version
docker run --rm hello-world
```
