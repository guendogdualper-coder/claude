#!/usr/bin/env bash
# Seelenstein – Discord-Bot installieren: Er begrüßt jeden, der neu auf den Discord-Server kommt, im Kanal „neu-dabei“
# (tools/discord/bot.js). Läuft ab dann von selbst, auch nach einem Neustart des Servers.
#
# Aufruf als root:  curl -fsSL https://seelenstein.online/server/discord-bot.sh | bash
# Er fragt nach dem Bot-Schlüssel (discord.com/developers → Seelenstein → Bot → Reset Token). Der Schlüssel bleibt auf
# diesem Server. Noch einmal aufrufen holt die neueste Fassung, nach dem Schlüssel fragt er dann nur, wenn der alte nicht
# mehr stimmt. Abschalten:  systemctl disable --now seelenstein-bot
set -euo pipefail

# Alles steht in einer Funktion: Bricht der Download mitten im Skript ab, läuft nichts davon halb
haupt() {
  local quelle="${QUELLE:-https://seelenstein.online}" f token versuch code start protokoll
  if [ "$(id -u)" -ne 0 ]; then echo "Bitte als root ausführen."; exit 1; fi
  umask 022

  echo "== Installiere, was der Bot braucht (Node, Chromium, Schriften) …"
  export DEBIAN_FRONTEND=noninteractive
  apt-get -o DPkg::Lock::Timeout=300 update -q >/dev/null
  apt-get -o DPkg::Lock::Timeout=300 install -y -q --no-install-recommends nodejs chromium chromium-sandbox \
    fonts-noto-core fonts-noto-cjk fonts-noto-color-emoji ca-certificates curl >/dev/null
  if ! node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 20 || (a === 20 && b >= 10) ? 0 : 1)'; then
    echo "!! Node $(node -v) ist zu alt, der Bot braucht mindestens 20.10 (Debian 13)."; exit 1
  fi

  # Erst alles laden und prüfen, an seinen Platz kommt es weiter unten
  echo "== Lade den Bot …"
  local dateien=(tools/discord/{bot,karte,plan,server}.js js/spielerschutz.js
    tools/discord/bilder/{server.png,karte-{dorf,krieger,ninja,magier,schamane,nekromant}.jpg}
    fonts/{marcellus-sc-400-latin,marcellus-sc-400-latin-ext,alegreya-sans-700-latin-lnum}.woff2)
  for f in "${dateien[@]}"; do curl -fsS --retry 3 --create-dirs -o "/var/cache/seelenstein-bot/$f" "$quelle/$f"; done
  for f in /var/cache/seelenstein-bot/tools/discord/*.js; do node --check "$f"; done
  pruefe() { node /var/cache/seelenstein-bot/tools/discord/bot.js --pruefen; }

  # Schlüssel: Der vorhandene bleibt, wenn er noch stimmt. Sonst verdeckt eintippen oder einfügen, nur root darf ihn lesen
  code=78
  if [ -s /etc/seelenstein-bot/token ]; then DISCORD_BOT_TOKEN_DATEI=/etc/seelenstein-bot/token pruefe && code=0 || code=$?; fi
  for versuch in 1 2 3; do
    if [ "$code" -ne 78 ]; then break; fi
    if [ "$versuch" -gt 1 ]; then echo "Gemeint ist der Token von der Seite „Bot“, nicht das Client Secret und nicht der Public Key."; fi
    echo
    echo "Bot-Schlüssel einfügen und Enter drücken (man sieht dabei nichts):"
    IFS= read -rs token < /dev/tty
    token="${token//[[:space:]]/}"
    DISCORD_BOT_TOKEN="$token" pruefe && code=0 || code=$?
    if [ "$code" -eq 0 ]; then
      install -d -m 700 /etc/seelenstein-bot
      (umask 077; printf '%s\n' "$token" > /etc/seelenstein-bot/token)
    fi
  done
  token=
  if [ "$code" -ne 0 ]; then echo "!! Abgebrochen, am Bot wurde nichts verändert."; exit 1; fi

  for f in "${dateien[@]}"; do install -D -m 644 "/var/cache/seelenstein-bot/$f" "/opt/seelenstein-bot/$f"; done
  # Eigener Nutzer nur für diesen Dienst (DynamicUser), schreiben darf er nur in seinen eigenen Ordner
  cat > /etc/systemd/system/seelenstein-bot.service <<'UNIT'
[Unit]
Description=Seelenstein Discord-Bot (begruesst neue Leute)
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=0

[Service]
ExecStart=/usr/bin/node --experimental-websocket /opt/seelenstein-bot/tools/discord/bot.js
LoadCredential=token:/etc/seelenstein-bot/token
Environment=DISCORD_BOT_TOKEN_DATEI=%d/token
DynamicUser=yes
StateDirectory=seelenstein-bot
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
NoNewPrivileges=yes
CapabilityBoundingSet=
Restart=always
RestartSec=30
RestartPreventExitStatus=78
MemoryMax=900M

[Install]
WantedBy=multi-user.target
UNIT
  systemctl daemon-reload
  systemctl enable seelenstein-bot 2>/dev/null
  start="@$(date +%s)"
  systemctl restart seelenstein-bot

  echo "== Warte, bis der Bot online ist …"
  for versuch in {1..30}; do
    sleep 2
    protokoll="$(journalctl -u seelenstein-bot --since "$start" --no-pager -o cat 2>/dev/null || true)"
    if [[ $'\n'"$protokoll"$'\n' == *$'\nOnline\n'* ]]; then
      echo "== FERTIG: Der Bot ist online. Schau in Discord in den Kanal „neu-dabei“ ganz oben."
      return
    fi
  done
  echo "!! Der Bot ist noch nicht online. Das steht im Protokoll:"
  printf '%s\n' "$protokoll" | tail -n 15
  exit 1
}
haupt "$@"
