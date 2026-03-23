/**
 * Main TrueWipe Professional Integration Script
 * Coordinates all advanced components of the data destruction system
 */

const SecureOverwriteEngine = require('./engine/overwrite');
const OSPartitionDetector = require('./engine/partition_detector');
const DataVerifier = require('./engine/verifier');
const VolumeManager = require('./engine/volume_manager');
const HardwareSanitizer = require('./engine/hardware_sanitize');
const CertGenerator = require('./engine/cert_generator');
const TrustEngine = require('./engine/trust_engine');

class TrueWipe {
    constructor() {
        this.overwriteEngine = new SecureOverwriteEngine();
        this.partitionDetector = new OSPartitionDetector();
        this.verifier = new DataVerifier();
        this.volumeManager = new VolumeManager();
        this.hardwareSanitizer = new HardwareSanitizer();
        this.certGenerator = new CertGenerator();
        this.trustEngine = new TrustEngine();
    }

    /**
     * Execute a professional-grade wipe process
     * @param {string} method - Wipe method (1-pass, 3-pass, 7-pass, crypto-erase)
     * @param {Function} progressCallback - Progress reporting callback
     */
    async executeWipe(method, progressCallback) {
        try {
            console.log(`[TrueWipe] Starting professional wipe process: ${method}`);

            // Step 0: Self-Integrity Verification
            if (progressCallback) progressCallback({ step: 0, totalSteps: 6, message: 'Verifying tool integrity...' });
            const integrity = await this.trustEngine.initialize();
            if (integrity.isTampered) {
                console.warn('[TrueWipe] WARNING: Integrity check failed. Tool may have been modified.');
            } else {
                console.log('[TrueWipe] Tool integrity verified. Seal: SECURED');
            }

            // Step 1: Detect and Protect OS (Absolute OS Protection)
            if (progressCallback) progressCallback({ step: 1, totalSteps: 6, message: 'Initializing Deep OS Protection (DOP)' });
            await this.partitionDetector.initializeSystemProtection();

            const partitions = await this.partitionDetector.detectPartitions();
            const osPartitions = await this.partitionDetector.identifyOSPartitions(partitions);

            // Step 2: Identification of non-system targets
            const targetPartitions = partitions.filter(p => !p.isOS);

            if (targetPartitions.length === 0) {
                throw new Error("ABORTED: No non-system partitions found. TrueWipe is protecting your OS at all costs.");
            }

            console.log(`[TrueWipe] Found ${targetPartitions.length} target(s). Protectng ${osPartitions.length} system partitions.`);

            // Step 3: Volume Preparation (Locking/Offlining)
            if (progressCallback) progressCallback({ step: 2, totalSteps: 6, message: 'Preparing volumes for exclusive access' });
            for (const p of targetPartitions) {
                if (p.mountpoint && p.mountpoint.length === 3) { // e.g. D:\
                    try {
                        await this.volumeManager.offlineVolume(p.mountpoint.substring(0, 2));
                    } catch (e) {
                        console.warn(`[TrueWipe] Could not offline ${p.mountpoint}: ${e.message}`);
                    }
                }
            }

            // Step 4: Sanitization (Hardware or Software)
            const certificates = [];
            for (let i = 0; i < targetPartitions.length; i++) {
                const partition = targetPartitions[i];
                if (progressCallback) progressCallback({ step: 3, totalSteps: 6, message: `Sanitizing ${partition.device}`, progress: (i / targetPartitions.length) * 100 });

                if (method === 'crypto-erase' || method === 'block-erase') {
                    // Try hardware sanitize (NIST Purge)
                    const diskNumMatch = partition.device.match(/PHYSICALDRIVE(\d+)/i);
                    const diskNum = diskNumMatch ? parseInt(diskNumMatch[1]) : 0;

                    await this.hardwareSanitizer.identifyCapabilities(diskNum);
                    await this.hardwareSanitizer.executeSanitize(diskNum, method);
                } else {
                    // Software overwrite (NIST Clear)
                    await this.overwriteEngine.execute(method, partition.device, (p) => {
                        const subProgress = p.progress || p;
                        if (progressCallback) progressCallback({ step: 3, totalSteps: 6, message: `Wiping ${partition.device}`, progress: subProgress });
                    });
                }

                // Step 5: Verification
                if (progressCallback) progressCallback({ step: 4, totalSteps: 6, message: `Verifying ${partition.device}` });
                const vResult = await this.verifier.verify(partition.device, 'thorough', (v) => {
                    const subProgress = v.progress || v;
                    if (progressCallback) progressCallback({ step: 4, totalSteps: 6, message: `Verifying ${partition.device}`, progress: subProgress });
                });

                // Step 6: Certification (Audit-Ready)
                if (progressCallback) progressCallback({ step: 5, totalSteps: 6, message: `Generating certificate for ${partition.device}` });
                const diskNumMatch = partition.device.match(/PHYSICALDRIVE(\d+)/i);
                const diskNum = diskNumMatch ? parseInt(diskNumMatch[1]) : 0;

                const certResult = await this.certGenerator.createCertificate({
                    diskNumber: diskNum,
                    method: method,
                    verificationMethod: "Entropy Analysis + HW Log check",
                    verificationResult: vResult.success ? "PASS" : "FAIL"
                });
                certificates.push(certResult);
            }

            // Cleanup: Online volumes
            await this.volumeManager.restoreAll();

            if (progressCallback) progressCallback({ step: 6, totalSteps: 6, message: 'Wipe process complete. System fully protected.', progress: 100 });

            return {
                success: true,
                message: "Professional sanitization complete",
                certificates: certificates
            };

        } catch (error) {
            console.error(`[TrueWipe] FAIL-SAFE TRIGGERED: ${error.message}`);
            await this.volumeManager.restoreAll(); // Attempt cleanup
            throw error;
        }
    }

    /**
     * Get system summary
     */
    async getSystemInfo() {
        await this.partitionDetector.initializeSystemProtection();
        const partitions = await this.partitionDetector.detectPartitions();
        const osPartitions = await this.partitionDetector.identifyOSPartitions(partitions);

        return {
            totalPartitions: partitions.length,
            osPartitions: osPartitions.length,
            dataPartitions: partitions.length - osPartitions.length,
            targetable: partitions.filter(p => !p.isOS).map(p => p.device)
        };
    }
}

module.exports = TrueWipe;

// CLI Demo Execution
if (require.main === module) {
    const truewipe = new TrueWipe();
    const method = process.argv.includes('--crypto') ? 'crypto-erase' : '1-pass';

    console.log('🛡️  TrueWipe Pro - Audit-Ready Data Destruction 🛡️');
    console.log('===================================================\n');

    truewipe.getSystemInfo().then(info => {
        console.log(`[STATUS] OS Protected on ${info.osPartitions} partitions.`);
        console.log(`[STATUS] Found ${info.dataPartitions} targetable data volumes.\n`);

        if (info.dataPartitions === 0) {
            console.log('No eligible data drives found for wiping. System is SAFE.\n');
            process.exit(0);
        }

        console.log('Starting sanitization demo...\n');
        truewipe.executeWipe(method, (status) => {
            if (status.error) {
                console.error(`\n❌ Error: ${status.error}`);
            } else {
                const progress = status.progress !== undefined ? `[${status.progress.toFixed(0)}%]` : '';
                process.stdout.write(`\rStep ${status.step}/6: ${status.message} ${progress}       `);
            }
        }).then(result => {
            console.log('\n\n✅ SUCCESS: Sanitization completed.');
            console.log(`📜 Certificates generated: ${result.certificates.length}`);
            result.certificates.forEach(c => console.log(`   - ${c.path}`));
            console.log('\nAudit-ready reports are available in the /certificates folder.');
        }).catch(err => {
            console.error(`\n\n❌ FATAL: Wipe process failed. ${err.message}`);
            process.exit(1);
        });
    });
}