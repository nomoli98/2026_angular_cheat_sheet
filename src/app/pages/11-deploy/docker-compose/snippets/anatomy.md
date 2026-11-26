```yaml compose.yaml
# one file, several containers = "services". Compose puts them on ONE network
# where each service is reachable by its NAME (http://backend:8080)
services:
    backend: # ← service name = host name on the network
        build: ./backend # build from ./backend/Dockerfile...
        # image: postgres:17-alpine   # ...or use a ready-made image
        ports:
            - '8080:8080' # HOST:CONTAINER, only for what YOU must open from the PC
        environment:
            KEY: value
            SECRET: ${SECRET} # from the .env file next to compose.yaml
        env_file: .env # or the whole file
        volumes:
            - data:/var/lib/data # named volume (Docker manages it)
            - ./conf:/etc/conf:ro # bind mount (a folder of your PC), read-only
        depends_on:
            - db # start db first
        restart: unless-stopped # restart after a crash / a reboot

volumes:
    data: # named volumes are declared here
```
