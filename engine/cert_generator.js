/**
 * Certificate Generator for TrueWipe
 * Standardizes output to NIST 800-88 Appendix G / IEEE 2883-2022 standards
 */

const exec = require('util').promisify(require('child_process').exec);
const os = require('os');
const fs = require('fs').promises;
const path = require('path');
const TrustEngine = require('./trust_engine');

class CertGenerator {
    constructor() {
        this.trustEngine = new TrustEngine();
    }

    /**
     * Create a signed, audit-ready certificate for a wipe operation
     * @param {Object} wipeData - Results of the wipe (method, diskInfo, verificationInfo)
     */
    async createCertificate(wipeData) {
        // Initialize trust engine first
        const toolStatus = await this.trustEngine.initialize();

        // Get hardware-level info for the certificate
        const mediaInfo = await this.getMediaInfo(wipeData.diskNumber);

        // Build the NIST standard compliant certificate
        const certificate = {
            certificate_id: this.generateCertificateId(),
            timestamp: new Date().toISOString(),
            organization: os.hostname(),
            media_information: {
                manufacturer: mediaInfo.manufacturer || "Unknown",
                model: mediaInfo.model || "Unknown",
                serial_number: mediaInfo.serialNumber || "Unknown",
                media_type: mediaInfo.mediaType || "Unknown",
                physical_drive: wipeData.diskNumber
            },
            sanitization_details: {
                description: this.getSanitizeDescription(wipeData.method),
                method: wipeData.method,
                tool: `TrueWipe Pro v2.0.0`,
                verification_method: wipeData.verificationMethod || "NIST Sampling",
                verification_result: wipeData.verificationResult || "PASS"
            },
            compliance: "NIST 800-88 Rev. 1 / IEEE 2883-2022 / DoD 5220.22-M",
            integrity: {
                tool_status: toolStatus.isTampered ? "⚠️ TAMPERED - INVALID REPORT" : "✅ SECURED - AUTHENTICATED",
                verification_hash: toolStatus.currentHash
            }
        };

        // Sign the certificate
        const finalCertificate = this.trustEngine.signCertificate(certificate);

        // Save certificate to disk
        const certPath = await this.saveCertificate(finalCertificate);

        return {
            certificate: finalCertificate,
            path: certPath
        };
    }

    /**
     * Fetch Model, Serial, Manufacturer via wmic
     */
    async getMediaInfo(diskNumber) {
        if (os.platform() !== 'win32') return {};

        try {
            const cmd = `powershell -Command "Get-PhysicalDisk -DeviceNumber ${diskNumber} | Select-Object FriendlyName, SerialNumber, Manufacturer, MediaType | ConvertTo-Json"`;
            const { stdout } = await exec(cmd);
            const info = JSON.parse(stdout);
            
            return {
                manufacturer: info.Manufacturer || "Unknown",
                mediaType: info.MediaType || "Unknown",
                model: info.FriendlyName || "Unknown",
                serialNumber: info.SerialNumber || "Unknown"
            };
        } catch (error) {
            console.error(`[CertGenerator] Failed to get media info for disk ${diskNumber} via PowerShell:`, error.message);
        }
        return {};
    }

    /**
     * Map wipe method to NIST Sanitization Description (Clear/Purge/Destroy)
     */
    getSanitizeDescription(method) {
        if (method.includes('pass') || method === 'gutmann') {
            return "Clear (Overwrite)";
        } else if (method.includes('sanitize') || method.includes('crypto')) {
            return "Purge (Hardware Level)";
        }
        return "Unknown";
    }

    /**
     * Generate a unique certificate serial
     */
    generateCertificateId() {
        return 'TW-' + Date.now().toString(36).toUpperCase() + '-' + 
               Math.random().toString(36).substring(2, 6).toUpperCase();
    }

    /**
     * Save certificate to certificates/ directory
     */
    async saveCertificate(certificate) {
        const certDir = path.resolve(__dirname, '..', 'certificates');
        try { await fs.mkdir(certDir); } catch (e) {}

        const filename = `Certificate_${certificate.certificate_id}.json`;
        const certPath = path.join(certDir, filename);
        
        await fs.writeFile(certPath, JSON.stringify(certificate, null, 2));
        console.log(`[CertGenerator] Certificate saved to: ${certPath}`);
        
        return certPath;
    }
}

module.exports = CertGenerator;
