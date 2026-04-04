#!/bin/bash
# TrueWipe Bootable USB/ISO Builder - Linux/Mac
echo "Building TrueWipe Bootable..."

read -p "USB mount point ^(/mnt/usb^): " MOUNT
MOUNT=${MOUNT:-/mnt/usb}

echo "Copying to $MOUNT..."
cp -r * "$MOUNT"/

echo "Setup complete."
echo "Use: dd if=alpine-node.iso of=/dev/sdX bs=4M"
echo "Mount USB, chroot or run sh scripts."
echo "Test: qemu-system-x86_64 -cdrom alpine.iso -boot d"

echo "BUILD OK!"
