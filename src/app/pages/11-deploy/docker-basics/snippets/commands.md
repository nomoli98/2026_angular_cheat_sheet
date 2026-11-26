```bash Build + run
# build an image from the Dockerfile in "." and name it (-t = tag)
docker build -t my-app .
docker build -t my-app:1.0 .        # with a version

# start a container from it
docker run -p 8080:80 my-app        # -p HOST:CONTAINER → http://localhost:8080
docker run -d --name web -p 8080:80 my-app   # -d = in the background, --name = easy to target
docker run --rm -it my-app sh       # --rm = deleted on exit, -it = interactive shell

# pass config
docker run -e JWT_SECRET=abc -p 3001:3001 my-api           # one env variable
docker run --env-file .env -p 3001:3001 my-api             # a whole file

# share a folder / keep data
docker run -v ${PWD}/data:/app/data my-api                 # bind mount (a host folder)
docker run -v pgdata:/var/lib/postgresql/data postgres     # named volume (managed by Docker)
```

```bash Inspect
docker ps              # running containers
docker ps -a           # + stopped ones
docker images          # images on this machine
docker logs web        # what the container printed
docker logs -f web     # follow (Ctrl+C to stop following)
docker exec -it web sh # open a shell INSIDE a running container
docker inspect web     # everything: IP, env, mounts...
```

```bash Stop
docker stop web        # stop (sends SIGTERM, then SIGKILL after 10 s)
docker start web       # start it again (same container, same data)
docker rm web          # delete the container (stop it first, or rm -f)
docker rmi my-app      # delete the image
```
