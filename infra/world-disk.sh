#!/usr/bin/env bash
# Runs as root on the VM. Never infer the data disk from device order.
set -euo pipefail
umask 077
fail() { echo "Eichenwacht storage: $*" >&2; exit 1; }
id=${1:?STACKIT volume ID required}
[[ $id =~ ^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$ ]] || fail 'invalid volume ID'
data=/var/lib/eichenwacht
backup=$data.before-$id
[[ ! -L $data ]] || fail 'unexpected data symlink'
entry="UUID=$id $data ext4 defaults,nodev,nosuid,noexec,nofail,x-systemd.device-timeout=60s 0 2"
existing=$(awk -v path="$data" -v src="UUID=$id" '$1 !~ /^#/ && ($2==path || $1==src)' /etc/fstab)
[[ -z $existing || $existing == "$entry" ]] || fail 'conflicting fstab entry'

# STACKIT virtio serials contain the first 20 characters of the volume ID.
serial=${id:0:20}
link=/dev/disk/by-id/virtio-$serial
for i in {1..60}; do
  [[ -b $link ]] && break
  sleep 1
done
[[ -b $link ]] || fail 'attached volume missing'
disk=$(readlink -f "$link")
[[ $(lsblk -dnro SERIAL "$disk") == "$serial" ]] || fail 'serial mismatch'
[[ $(lsblk -nro TYPE "$disk") == disk ]] || fail 'expected a whole disk without partitions'

check_mount() {
  [[ $(findmnt -rn -M "$data" -o UUID) == "$id" ]] || fail 'wrong filesystem mounted'
  [[ $(findmnt -rn -M "$data" -o SOURCE) == "$disk" ]] || fail 'wrong device mounted'
}
if mountpoint -q "$data"; then
  check_mount
  [[ -n $existing ]] || fail 'persistent mount missing'
  exit 0
fi
[[ -z $(lsblk -dnro MOUNTPOINTS "$disk") ]] || fail 'volume already in use'
signatures=$(wipefs --no-act --noheadings --output TYPE "$disk")
if [[ -z $signatures ]]; then
  [[ -z $existing && ! -e $backup ]] || fail 'previously configured disk has no filesystem'
  mkfs.ext4 -q -m 1 -L eichenwacht -U "$id" "$disk"
  udevadm settle
fi
[[ $(blkid -p -s TYPE -o value "$disk") == ext4 &&
   $(blkid -p -s UUID -o value "$disk") == "$id" ]] || fail 'refusing foreign filesystem'

# Copy only onto an empty volume. Keep the final stopped copy on the boot disk.
stage=$(mktemp -d /run/eichenwacht-volume.XXXXXX)
cleanup() {
  if mountpoint -q "$stage"; then umount "$stage"; fi
  rmdir "$stage"
}
trap cleanup EXIT
mount -t ext4 -o nodev,nosuid,noexec "$disk" "$stage"
if [[ -d $data && -n $(find "$data" -mindepth 1 -maxdepth 1 -print -quit) ]]; then
  [[ ! -e $backup ]] || fail 'backup path already exists'
  [[ -z $(find "$stage" -mindepth 1 -maxdepth 1 ! -name lost+found -print -quit) ]] ||
    fail 'both disks have data, refusing to merge'
  systemctl stop eichenwacht.service
  cp -a "$data/." "$stage/"
  diff -qr --no-dereference -x lost+found "$data" "$stage" || fail 'copy verification failed'
  sync -f "$stage"
  mv -T "$data" "$backup"
  chown root:root "$backup"
  chmod 0700 "$backup"
fi
[[ ! -e $backup/world.json || -s $stage/world.json ]] || fail 'previous world missing'
chown eichenwacht:eichenwacht "$stage"
chmod 0700 "$stage"
umount "$stage"
install -d -o root -g root -m 0700 "$data"
if [[ -z $existing ]]; then printf '\n%s\n' "$entry" >>/etc/fstab; fi
systemctl daemon-reload
systemctl start var-lib-eichenwacht.mount
check_mount
