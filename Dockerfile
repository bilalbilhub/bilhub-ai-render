FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends nginx curl ca-certificates unzip \
  && rm -rf /var/lib/apt/lists/*

RUN npm install -g @opencode/cli@2.4.2

COPY start.sh /start.sh
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY index.html /usr/share/nginx/html/index.html
COPY search.js /app/search.js
COPY opencode.json /root/.config/opencode/opencode.json
COPY BILHUB.md /root/.config/opencode/BILHUB.md
COPY skills.zip /tmp/skills.zip

RUN mkdir -p /root/.config/opencode/skills \
  && unzip -q /tmp/skills.zip -d /root/.config/opencode/skills \
  && rm /tmp/skills.zip \
  && chmod +x /start.sh

ENV OPENCODE_PASSWORD=change-this-password
ENV PORT=10000

EXPOSE 10000

CMD ["/start.sh"]
