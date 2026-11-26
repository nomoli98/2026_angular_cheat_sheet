```nginx nginx.conf
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # gzip the text files
    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;

    # SPA fallback: /security/login is not a file → send index.html,
    # the Angular router reads the URL and shows the right page
    location / {
        try_files $uri $uri/ /index.html;
    }

    # main-ABC123.js, styles-XYZ.css: the name changes on every build → cache 1 year
    location ~* \.(?:js|css|woff2?|ttf|svg|png|jpg|jpeg|gif|ico|webp)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # index.html must NEVER be cached, or users keep the old app after a deploy
    location = /index.html {
        add_header Cache-Control "no-cache";
    }
}
```
