```bash terminal
# build the image (from the folder with the Dockerfile)
docker build -t angular-front .

# run it: http://localhost:8080
docker run -d --name front -p 8080:80 angular-front

# check
docker logs front
curl -I http://localhost:8080/security/login   # 200 thanks to try_files

# after a code change: rebuild + replace
docker rm -f front
docker build -t angular-front . && docker run -d --name front -p 8080:80 angular-front
```
