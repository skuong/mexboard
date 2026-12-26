set -ux
cd "$GITHUB_WORKSPACE"
dir=src-tauri/src/mxb_link
if [ "${1:-}" != app ]; then
  sw_vers; ls -ld /usr/local /usr/local/bin; cat /etc/paths
  osacompile -o /tmp/add.scpt $dir/add_link.applescript; echo "compile add $?"
  osacompile -o /tmp/remove.scpt $dir/remove_link.applescript; echo "compile remove $?"
  mkdir -p "/tmp/My Apps/It's Mexboard.app/Contents/MacOS"
  mxb="/tmp/My Apps/It's Mexboard.app/Contents/MacOS/mxb"
  printf '#!/bin/sh\necho hello from mxb\n' > "$mxb"; chmod +x "$mxb"
  plain() { sed 's/ with prompt .* with administrator privileges//' "$1"; }
  sudo osascript -e "$(plain $dir/add_link.applescript)" "$mxb"; echo "add $?"
  ls -l /usr/local/bin/mxb; zsh -lc mxb; bash -lc mxb
  sudo osascript -e "$(plain $dir/add_link.applescript)" "$mxb"; echo "add again $?"; ls -l /usr/local/bin/mxb
  sudo osascript -e "$(plain $dir/remove_link.applescript)"; echo "remove $?"; ls -l /usr/local/bin/mxb
  osascript -e 'error number -128'; echo "what cancel prints: $?"
  exit 0
fi
app=$(ls -d src-tauri/target/release/bundle/macos/*.app); ls -l "$app/Contents/MacOS"
sudo cp -R "$app" /Applications/
name=$(basename "$app")
sudo osascript -e "$(sed 's/ with prompt .* with administrator privileges//' $dir/add_link.applescript)" "/Applications/$name/Contents/MacOS/mxb"
ls -l /usr/local/bin/mxb
zsh -lc 'which mxb; mxb version --no-start; mxb status; mxb version; mxb clip add "from a Mac"; mxb clip list -n 2; mxb settings list'
sleep 5; screencapture -x /tmp/screen.png; ls -l /tmp/screen.png
(cd src-tauri && cargo test --locked mxb_link 2>&1 | tail -12)
