#!/bin/bash
# Run ONCE on a fresh Amazon Linux 2023 EC2 instance (paste into "User data" at launch,
# or run with sudo). Installs Node.js and registers the app as a service on port 80.
set -euxo pipefail
dnf install -y nodejs unzip
id foodapp &>/dev/null || useradd -r -s /sbin/nologin foodapp
mkdir -p /opt/foodapp/app && chown -R foodapp:foodapp /opt/foodapp

cat > /etc/systemd/system/foodapp.service <<'UNIT'
[Unit]
Description=Karahi Express food delivery app
After=network.target

[Service]
User=foodapp
WorkingDirectory=/opt/foodapp/app
Environment=NODE_ENV=production
Environment=PORT=80
ExecStart=/usr/bin/node src/server.js
AmbientCapabilities=CAP_NET_BIND_SERVICE
Restart=always

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable foodapp
