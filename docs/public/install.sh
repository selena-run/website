#!/bin/sh
# Selena 安装脚本(macOS / Linux):拉源码 → 本机构建 → 安装。重复运行就是更新。
#
#   curl -fsSL https://selena.run/install.sh | sh
#   curl -fsSL https://selena.run/install.sh | sh -s -- --mirror      # 国内网络
#   curl -fsSL https://selena.run/install.sh | sh -s -- --uninstall
#
# 也有现成的安装包:https://selena.run/guide/install 。没有 Apple 开发者证书,安装包第一次打开要手动放行;本机构建的不用。
#
# 这个脚本不用 sudo、不装系统依赖、不改 shell 配置。写入的位置:
#   源码和构建缓存   ~/.local/share/selena-src
#   macOS            /Applications/Selena.app
#   Linux            ~/.local/opt/selena、~/.local/bin/selena、~/.local/share/applications/selena.desktop
# macOS 上第一次打包会在登录钥匙串里造一张只在本机有效的签名证书。
#
# 环境变量:
#   SELENA_REPO     源码仓库,默认 https://github.com/selena-run/selena.git
#   SELENA_REF      分支或 tag,默认最新的发布版本
#   SELENA_SRC      源码目录
#   SELENA_PREFIX   Linux 安装前缀,默认 ~/.local
#   SELENA_YES=1    同 --yes

set -eu

REPO="${SELENA_REPO:-https://github.com/selena-run/selena.git}"
REF="${SELENA_REF:-}"   # 空 = 最新的发布版本,见 resolve_ref
PREFIX="${SELENA_PREFIX:-$HOME/.local}"
SRC="${SELENA_SRC:-$HOME/.local/share/selena-src}"
YES="${SELENA_YES:-0}"
MIRROR=0
ACTION=install

NODE_MIN=22.22.2
NEED_GB=6
MAC_APP=/Applications/Selena.app
# 两个标记,更新和卸载只动自己装的东西。放在 .git/ 里,不会被 git status 看见。
# 要分开记:源码拉下来了但构建失败时,已有的那份 app 仍然不是本脚本装的。
MARK="$SRC/.git/selena-installer"          # 源码目录是本脚本建的
APP_MARK="$SRC/.git/selena-installer-app"  # app 是本脚本装的(装成功才写)

say()  { printf '\n==> %s\n' "$*"; }
note() { printf '    %s\n' "$*"; }
die()  { printf '\n错误:%s\n' "$1" >&2; shift; for l in "$@"; do printf '    %s\n' "$l" >&2; done; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }

usage() {
  cat <<'EOF'
用法: install.sh [选项]
  --mirror      npm 和 Electron 走 npmmirror.com 镜像(国内网络)
  --ref=<名字>  装指定的分支或 tag(默认最新的发布版本)
  --yes         不询问,直接继续
  --uninstall   卸载程序和源码,保留对话、待办等数据
  --help        显示这段说明
EOF
}

# `curl | sh` 时标准输入是脚本本身,提问必须从终端读;没有终端就不能默认当成同意。
has_tty() { (: </dev/tty) 2>/dev/null; }
confirm() {
  [ "$YES" = 1 ] && return 0
  has_tty || die "需要确认:$1" "当前没有终端可以提问。确定要继续的话加上 --yes 再运行。"
  printf '\n%s [y/N] ' "$1" >/dev/tty
  read -r answer </dev/tty || answer=
  case "$answer" in y|Y|yes|YES) return 0 ;; *) return 1 ;; esac
}

# 子命令的标准输入接到终端(打包时可能要问钥匙串密码);没有终端就接 /dev/null。
run() { if has_tty; then "$@" </dev/tty; else "$@" </dev/null; fi; }

check_platform() {
  OS=$(uname -s)
  case "$OS" in
    Darwin)
      if [ "$(uname -m)" != arm64 ]; then
        if [ "$(sysctl -n sysctl.proc_translated 2>/dev/null || echo 0)" = 1 ]; then
          die "当前终端跑在 Rosetta 下" "请换一个原生 arm64 的终端再运行。"
        fi
        note "注意:尚未在 Intel Mac 上测试,建议使用 Apple Silicon 机型。"
      fi ;;
    Linux) ;;
    *) die "不支持的系统:$OS" "目前只支持 macOS 和 Linux。" ;;
  esac
}

check_deps() {
  [ "$(id -u)" != 0 ] || die "不要用 root 或 sudo 运行" "Selena 装在当前用户目录下,不需要管理员权限。"

  if [ "$OS" = Darwin ]; then
    xcode-select -p >/dev/null 2>&1 || die "缺少 Xcode 命令行工具" "先运行:xcode-select --install"
  else
    missing=
    for c in git python3 make g++; do have "$c" || missing="$missing $c"; done
    [ -z "$missing" ] || die "缺少:$missing" \
      "Debian / Ubuntu:sudo apt install git python3 make g++" \
      "Fedora:sudo dnf install git python3 make gcc-c++" \
      "Arch:sudo pacman -S --needed git python base-devel"
  fi
  have git || die "缺少 git"

  if ! have node || ! have npm; then
    die "缺少 Node.js(需要 ≥ $NODE_MIN)" "从 https://nodejs.org 安装,或者用 nvm、fnm、Homebrew。"
  fi
  # shellcheck disable=SC2016
  node -e '
    const a = process.versions.node.split(".").map(Number), b = process.argv[1].split(".").map(Number)
    for (let i = 0; i < 3; i++) if (a[i] !== b[i]) process.exit(a[i] > b[i] ? 0 : 1)
  ' "$NODE_MIN" || die "Node.js 版本太低:$(node -v),需要 ≥ $NODE_MIN"

  mkdir -p "$(dirname "$SRC")"
  free_gb=$(df -Pk "$(dirname "$SRC")" | awk 'NR==2 { print int($4 / 1048576) }')
  if [ "$free_gb" -lt "$NEED_GB" ] && [ ! -e "$MARK" ]; then
    die "磁盘空间不够:剩 ${free_gb} GB,构建大约需要 ${NEED_GB} GB"
  fi
}

# 已经有一份不是本脚本装的 Selena(比如自己从源码打包的)就先问,免得悄悄换掉它。
check_existing() {
  if [ "$OS" = Darwin ]; then target="$MAC_APP"; else target="$PREFIX/opt/selena"; fi
  if [ -e "$target" ] && [ ! -e "$APP_MARK" ]; then
    confirm "$target 已经存在,而且不是这个脚本装的。要用新构建的版本替换它吗?" || die "已取消,什么都没改。"
  fi
}

# 没指定就装最新的发布版本(vX.Y.Z 里最大的那个);仓库还没有发布过才用 main。
resolve_ref() {
  [ -z "$REF" ] || return 0
  tags=$(git ls-remote --tags --refs "$REPO" 'v*') ||
    die "连不上源码仓库:$REPO" "检查网络后重试;需要代理的话先设好 https_proxy。"
  latest=$(printf '%s\n' "$tags" | sed -n 's|^.*refs/tags/v\([0-9][0-9]*\.[0-9][0-9]*\.[0-9][0-9]*\)$|\1|p' |
    sort -t. -k1,1n -k2,2n -k3,3n | tail -n 1)
  REF="${latest:+v$latest}"
  REF="${REF:-main}"
}

fetch_source() {
  if [ -e "$SRC" ]; then
    [ -e "$MARK" ] || die "$SRC 已经存在,但不是这个脚本建的" "换个目录:SELENA_SRC=<目录>,或者先把它移走。"
    [ -z "$(git -C "$SRC" status --porcelain --untracked-files=no)" ] ||
      die "$SRC 里有没提交的改动" "先处理掉再更新,查看:git -C \"$SRC\" status"
    say "更新源码($REF)"
    git -C "$SRC" remote set-url origin "$REPO"
    git -C "$SRC" fetch --quiet --depth 1 origin "$REF"
    git -C "$SRC" checkout --quiet --detach FETCH_HEAD
  else
    say "下载源码($REF)"
    git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$REF" "$REPO" "$SRC"
    : >"$MARK"
  fi
  note "版本 $(git -C "$SRC" log -1 --format='%h  %cd' --date=short)"
}

build() {
  cd "$SRC"
  if [ "$MIRROR" = 1 ]; then
    export npm_config_registry=https://registry.npmmirror.com
    export ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
  fi

  say "安装依赖(第一次要下载几百 MB)"
  # package-lock.json 里记的可能是另一个源的下载地址,统一换成当前配置的 registry;完整性校验不受影响。
  run npm ci --no-audit --no-fund --replace-registry-host=always

  say "下载 Electron"
  run node node_modules/electron/install.js ||
    die "Electron 下载失败" "国内网络可以加 --mirror 再试一次。"

  if [ "$OS" = Darwin ]; then
    say "构建并安装到 $MAC_APP"
    note "如果弹出钥匙串授权,输入登录密码并点「始终允许」。"
    run npm run package:install
  else
    say "构建"
    run npm run package
    install_linux
  fi
}

install_linux() {
  case "$(uname -m)" in
    aarch64|arm64) built="$SRC/dist/linux-arm64-unpacked" ;;
    *)             built="$SRC/dist/linux-unpacked" ;;
  esac
  [ -x "$built/selena" ] || die "没找到构建产物:$built/selena"

  dest="$PREFIX/opt/selena"
  say "安装到 $dest"
  mkdir -p "$PREFIX/opt" "$PREFIX/bin" "$PREFIX/share/applications"
  # 先放好新版再切换,旧版留到切换成功之后才删。
  rm -rf "$dest.new" "$dest.old"
  mv "$built" "$dest.new"
  cp "$SRC/resources/icon.png" "$dest.new/icon.png"
  if [ -e "$dest" ]; then mv "$dest" "$dest.old"; fi
  if ! mv "$dest.new" "$dest"; then
    if [ -e "$dest.old" ]; then mv "$dest.old" "$dest"; fi
    die "安装失败,已经换回旧版。"
  fi
  rm -rf "$dest.old"
  ln -sf "$dest/selena" "$PREFIX/bin/selena"

  cat >"$PREFIX/share/applications/selena.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Selena
Comment=AI 桌面工作台
Exec="$dest/selena" %U
Icon=$dest/icon.png
Terminal=false
Categories=Development;
MimeType=x-scheme-handler/selena;
EOF
}

# 有些发行版(Ubuntu 23.10 起默认如此)不让普通程序建用户命名空间,Chromium 的沙箱会起不来。
# 只给出命令让用户自己决定,不替他 sudo,也不用 --no-sandbox 绕过去。
sandbox_hint() {
  restricted=0
  [ "$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null || echo 0)" = 1 ] && restricted=1
  [ "$(cat /proc/sys/kernel/unprivileged_userns_clone 2>/dev/null || echo 1)" = 0 ] && restricted=1
  if [ "$restricted" = 1 ]; then
    printf '\n%s\n' "这台机器限制了用户命名空间,启动前需要给沙箱程序授权(每次更新后要重做):"
    note "sudo chown root:root \"$PREFIX/opt/selena/chrome-sandbox\""
    note "sudo chmod 4755 \"$PREFIX/opt/selena/chrome-sandbox\""
  fi
}

finish() {
  say "装好了"
  if [ "$OS" = Darwin ]; then
    note "启动:open -a Selena"
  else
    case ":$PATH:" in
      *":$PREFIX/bin:"*) note "启动:selena(或者从应用菜单里打开)" ;;
      *) note "启动:$PREFIX/bin/selena(或者从应用菜单里打开)" ;;
    esac
    sandbox_hint
  fi
  note "登录与账号:https://selena.run/guide/login"
  note "更新:重新运行这个脚本"
}

uninstall() {
  [ -e "$MARK" ] || die "没有找到这个脚本装的 Selena($SRC)"
  if [ "$OS" = Darwin ]; then app="$MAC_APP"; else app="$PREFIX/opt/selena"; fi
  # 只装到一半(没有 APP_MARK)时,那个位置上的 app 不是我们的,只清源码。
  if [ ! -e "$APP_MARK" ]; then
    confirm "没有装成功过,将只删除源码 $SRC。继续吗?" || die "已取消,什么都没删。"
    rm -rf "$SRC"
    say "已删除 $SRC"
    return 0
  fi
  confirm "将删除 $app 和 $SRC,保留对话、待办等数据。继续吗?" || die "已取消,什么都没删。"
  if [ "$OS" = Darwin ]; then
    if pgrep -x Selena >/dev/null 2>&1; then die "Selena 还在运行,先退出它再卸载。"; fi
    rm -rf "$MAC_APP" "$MAC_APP.prev"
    data="$HOME/Library/Application Support/selena"
  else
    rm -rf "$PREFIX/opt/selena"
    rm -f "$PREFIX/bin/selena" "$PREFIX/share/applications/selena.desktop"
    data="${XDG_CONFIG_HOME:-$HOME/.config}/selena"
  fi
  rm -rf "$SRC"
  say "已卸载"
  note "数据还在:$data"
}

# 全部放在 main 里,最后一行才调用:下载中断时不会执行到一半的脚本。
main() {
  while [ $# -gt 0 ]; do
    case "$1" in
      --mirror) MIRROR=1 ;;
      --ref=*) REF="${1#--ref=}" ;;
      --yes|-y) YES=1 ;;
      --uninstall) ACTION=uninstall ;;
      --help|-h) usage; exit 0 ;;
      *) usage >&2; die "不认识的参数:$1" ;;
    esac
    shift
  done

  check_platform
  if [ "$ACTION" = uninstall ]; then uninstall; exit 0; fi
  check_deps
  check_existing
  resolve_ref
  fetch_source
  build
  : >"$APP_MARK"
  finish
}

main "$@"
