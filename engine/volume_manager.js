/**
 * Volume Manager for TrueWipe
 * Handles volume locking and offlining to prevent "Device Busy" errors
 */

const exec = require('util').promisify(require('child_process').exec);
const os = require('os');
const fs = require('fs').promises;
const path = require('path');

class VolumeManager {
    constructor() {
        this.offlinedVolumes = [];
    }

    /**
     * Offline a volume on Windows to allow exclusive disk access
     * @param {string} driveLetter - Drive letter (e.g., "D:")
     */
    async offlineVolume(driveLetter) {
        if (os.platform() !== 'win32') return;

        const letter = driveLetter.replace(':', '').toUpperCase();
        console.log(`[VolumeManager] Attempting to offline volume ${letter}:`);

        const scriptPath = path.join(os.tmpdir(), `truewipe_offline_${letter}.txt`);
        const scriptContent = `select volume ${letter}\noffline volume\n`;

        try {
            await fs.writeFile(scriptPath, scriptContent);
            const { stdout, stderr } = await exec(`diskpart /s "${scriptPath}"`);
            
            if (stderr || stdout.includes("DiskPart has encountered an error")) {
                throw new Error(`Diskpart error: ${stdout || stderr}`);
            }

            console.log(`[VolumeManager] Volume ${letter}: is now offline`);
            this.offlinedVolumes.push(letter);
        } catch (error) {
            console.error(`[VolumeManager] Failed to offline volume ${letter}:`, error.message);
            throw error;
        } finally {
            try { await fs.unlink(scriptPath); } catch (e) {}
        }
    }

    /**
     * Online a previously offlined volume
     * @param {string} driveLetter - Drive letter
     */
    async onlineVolume(driveLetter) {
        if (os.platform() !== 'win32') return;

        const letter = driveLetter.replace(':', '').toUpperCase();
        console.log(`[VolumeManager] Attempting to online volume ${letter}:`);

        const scriptPath = path.join(os.tmpdir(), `truewipe_online_${letter}.txt`);
        const scriptContent = `select volume ${letter}\nonline volume\n`;

        try {
            await fs.writeFile(scriptPath, scriptContent);
            await exec(`diskpart /s "${scriptPath}"`);
            console.log(`[VolumeManager] Volume ${letter}: is now online`);
            
            this.offlinedVolumes = this.offlinedVolumes.filter(v => v !== letter);
        } catch (error) {
            console.warn(`[VolumeManager] Failed to online volume ${letter}:`, error.message);
        } finally {
            try { await fs.unlink(scriptPath); } catch (e) {}
        }
    }

    /**
     * Restore all offlined volumes
     */
    async restoreAll() {
        for (const letter of [...this.offlinedVolumes]) {
            await this.onlineVolume(letter);
        }
    }
}

module.exports = VolumeManager;
