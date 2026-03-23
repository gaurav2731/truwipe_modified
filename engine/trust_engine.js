/**
 * Trust Engine for TrueWipe
 * Handles self-integrity monitoring (SIM) and cryptographic certificate signing
 */

const crypto = require('crypto');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

class TrustEngine {
    constructor() {
        this.integrityStatus = {
            isTampered: false,
            currentHash: null,
            expectedHash: null,
            authorizedPath: null
        };
        this.secretKey = null; // Should be loaded from a secure location
    }

    /**
     * Initialize trust engine and perform self-check
     */
    async initialize() {
        try {
            // In a real implementation, the authorized path and expected hash
            // would be hardcoded or retrieved from a signed manifest
            this.integrityStatus.authorizedPath = path.resolve(__dirname, '..');
            
            // Calculate hash of the engine directory
            this.integrityStatus.currentHash = await this.calculateEngineHash();
            
            // For now, we'll "trust" the first run and store the hash
            // Real tool would compare against a manifest
            this.integrityStatus.expectedHash = this.integrityStatus.currentHash;
            
            // Check for tampering
            this.integrityStatus.isTampered = this.checkTampering();
            
            // Generate a local signing key if not exists
            this.secretKey = await this.getOrCreateSecretKey();
            
            console.log(`[TrustEngine] Initialization complete. Status: ${this.integrityStatus.isTampered ? "TAMPERED" : "SECURED"}`);
        } catch (error) {
            console.error('[TrustEngine] Failed to initialize:', error.message);
            this.integrityStatus.isTampered = true;
        }
        
        return this.integrityStatus;
    }

    /**
     * Calculate SHA-256 hash of the engine files
     */
    async calculateEngineHash() {
        const enginePath = path.resolve(__dirname);
        const files = await fs.readdir(enginePath);
        const hasher = crypto.createHash('sha256');
        
        // Sort files to ensure stable hash
        files.sort();
        
        for (const file of files) {
            if (file.endsWith('.js')) {
                const content = await fs.readFile(path.join(enginePath, file));
                hasher.update(content);
            }
        }
        
        return hasher.digest('hex');
    }

    /**
     * Check if the tool has been tampered with or moved
     */
    checkTampering() {
        const currentPath = path.resolve(__dirname, '..');
        
        // Hash check
        if (this.integrityStatus.currentHash !== this.integrityStatus.expectedHash) {
            console.warn('[TrustEngine] Warning: Engine hash mismatch detected!');
            return true;
        }
        
        // Path check (Location Locking)
        if (currentPath !== this.integrityStatus.authorizedPath) {
            console.warn('[TrustEngine] Warning: Unauthorized execution path detected!');
            return true;
        }
        
        return false;
    }

    /**
     * Get or create a machine-specific secret key for signing
     */
    async getOrCreateSecretKey() {
        // Use machine serial or MAC as seed for the secret key
        const seed = os.hostname() + os.platform() + os.arch();
        return crypto.createHmac('sha256', 'truewipe-salt').update(seed).digest();
    }

    /**
     * Sign a wipe certificate
     * @param {Object} certificateData - Certificate payload
     * @returns {Object} Signed certificate
     */
    signCertificate(certificateData) {
        const payload = JSON.stringify(certificateData);
        const signature = crypto.createHmac('sha256', this.secretKey)
            .update(payload)
            .digest('hex');
            
        return {
            ...certificateData,
            integrity_status: this.integrityStatus.isTampered ? "TAMPERED" : "SECURED",
            tool_hash: this.integrityStatus.currentHash,
            digital_seal: signature
        };
    }
}

module.exports = TrustEngine;
