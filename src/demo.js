const SymmetricEncryption = require('./symmetric-encryption');
const PasswordHashing = require('./password-hashing');
const AsymmetricEncryption = require('./asymmetric-encryption');

function demonstrateSymmetricEncryption() {
    console.log('\n=== DEMO ENKRIPSI SIMETRIS (AES) ===');
    
    const symEncryption = new SymmetricEncryption();
    const password = 'password123';
    
    const personalData = {
        nama: 'John Doe',
        email: 'john@example.com',
        nomorTelepon: '08123456789',
        alamat: 'Jl. Contoh No. 123, Jakarta'
    };
    
    console.log('Data pribadi asli:', personalData);
    
    const encryptedData = symEncryption.encryptPersonalData(personalData, password);
    console.log('\nData setelah dienkripsi:');
    console.log(JSON.stringify(encryptedData, null, 2));
    
    const decryptedData = symEncryption.decryptPersonalData(encryptedData, password);
    console.log('\nData setelah didekripsi:', decryptedData);
}

function demonstratePasswordHashing() {
    console.log('\n=== DEMO PASSWORD HASHING ===');
    
    const passwordHashing = new PasswordHashing();
    const password = 'mySecurePassword123';
    
    const hashedPassword = passwordHashing.hashPassword(password);
    console.log('Password hash result:');
    console.log(hashedPassword);
    
    const isValid = passwordHashing.verifyPassword(password, hashedPassword);
    console.log(`\nVerifikasi password benar: ${isValid}`);
    
    const isInvalid = passwordHashing.verifyPassword('wrongPassword', hashedPassword);
    console.log(`Verifikasi password salah: ${isInvalid}`);
    
    const dataToHash = 'Data sensitif yang perlu di-hash';
    const hashedData = passwordHashing.createSecureHash(dataToHash);
    console.log(`\nHash dari data: ${hashedData}`);
    
    const secret = 'secret-key';
    const hmac = passwordHashing.createHMAC(dataToHash, secret);
    console.log(`HMAC dari data: ${hmac}`);
    
    const hmacValid = passwordHashing.verifyHMAC(dataToHash, secret, hmac);
    console.log(`Verifikasi HMAC: ${hmacValid}`);
}

function demonstrateAsymmetricEncryption() {
    console.log('\n=== DEMO ENKRIPSI ASIMETRIS (RSA) ===');
    
    const asymEncryption = new AsymmetricEncryption();
    
    console.log('Generating key pair...');
    const { publicKey, privateKey } = asymEncryption.generateKeyPair();
    
    console.log('Public Key (sebagian):');
    console.log(publicKey.substring(0, 100) + '...');
    
    const message = 'Data pribadi yang sangat rahasia';
    console.log(`\nPesan asli: ${message}`);
    
    const encrypted = asymEncryption.encrypt(message, publicKey);
    console.log(`Pesan terenkripsi: ${encrypted.substring(0, 50)}...`);
    
    const decrypted = asymEncryption.decrypt(encrypted, privateKey);
    console.log(`Pesan terdekripsi: ${decrypted}`);
    
    const signature = asymEncryption.sign(message, privateKey);
    console.log(`\nDigital signature: ${signature.substring(0, 50)}...`);
    
    const signatureValid = asymEncryption.verify(message, signature, publicKey);
    console.log(`Verifikasi signature: ${signatureValid}`);
}

function demonstrateHybridEncryption() {
    console.log('\n=== DEMO HYBRID ENCRYPTION ===');
    
    const asymEncryption = new AsymmetricEncryption();
    const { publicKey, privateKey } = asymEncryption.generateKeyPair();
    
    const largeData = 'Data yang sangat besar '.repeat(100);
    console.log(`Data asli (${largeData.length} karakter): ${largeData.substring(0, 50)}...`);
    
    const hybridResult = asymEncryption.hybridEncryption(largeData, publicKey);
    console.log('\nHybrid encryption completed');
    console.log('Encrypted session key:', hybridResult.encryptedSessionKey.substring(0, 50) + '...');
    
    const decryptedData = asymEncryption.hybridDecryption(hybridResult, privateKey);
    console.log(`\nDecrypted data matches: ${decryptedData === largeData}`);
}

function demonstrateDataProtectionScenario() {
    console.log('\n=== SKENARIO PERLINDUNGAN DATA PRIBADI ===');
    
    const symEncryption = new SymmetricEncryption();
    const passwordHashing = new PasswordHashing();
    const asymEncryption = new AsymmetricEncryption();
    
    const userData = {
        username: 'johndoe',
        password: 'userPassword123',
        personalInfo: {
            nama: 'John Doe',
            nik: '1234567890123456',
            email: 'john@example.com',
            nomorRekening: '1234-5678-9012-3456'
        }
    };
    
    console.log('1. Hash password user');
    const hashedPassword = passwordHashing.hashPassword(userData.password);
    console.log('Password berhasil di-hash');
    
    console.log('\n2. Enkripsi data pribadi dengan AES (dengan random salt)');
    const masterKey = 'masterKey123';
    const encryptedPersonalInfo = symEncryption.encryptPersonalData(userData.personalInfo, masterKey);
    console.log('Data pribadi berhasil dienkripsi');
    console.log('Random salt yang digunakan:', encryptedPersonalInfo.salt);
    
    console.log('\n3. Generate key pair untuk komunikasi');
    const { publicKey, privateKey } = asymEncryption.generateKeyPair();
    
    console.log('\n4. Simulasi pengiriman data terenkripsi');
    const dataToSend = JSON.stringify(encryptedPersonalInfo);
    const hybridEncrypted = asymEncryption.hybridEncryption(dataToSend, publicKey);
    console.log('Data siap untuk dikirim dengan aman');
    
    console.log('\n5. Simulasi penerimaan dan dekripsi data');
    const receivedData = asymEncryption.hybridDecryption(hybridEncrypted, privateKey);
    const parsedData = JSON.parse(receivedData);
    const finalDecrypted = symEncryption.decryptPersonalData(parsedData, masterKey);
    
    console.log('\nData pribadi setelah proses lengkap:');
    console.log(finalDecrypted);
    
    console.log('\n6. Verifikasi password');
    const passwordValid = passwordHashing.verifyPassword(userData.password, hashedPassword);
    console.log(`Password verification: ${passwordValid}`);
}

function main() {
    console.log('PROOF OF CONCEPT - TEKNIK ENKRIPSI UNTUK DATA PRIBADI');
    console.log('=====================================================');
    
    demonstrateSymmetricEncryption();
    demonstratePasswordHashing();
    demonstrateAsymmetricEncryption();
    demonstrateHybridEncryption();
    demonstrateDataProtectionScenario();
    
    console.log('\n=== RINGKASAN TEKNIK ENKRIPSI ===');
    console.log('1. Symmetric Encryption (AES): Untuk enkripsi data dengan kunci yang sama');
    console.log('2. Password Hashing (PBKDF2): Untuk menyimpan password dengan aman');
    console.log('3. Asymmetric Encryption (RSA): Untuk komunikasi aman tanpa berbagi kunci');
    console.log('4. Hybrid Encryption: Kombinasi RSA + AES untuk data besar');
    console.log('5. Digital Signature: Untuk verifikasi integritas dan autentikasi');
    console.log('6. HMAC: Untuk verifikasi integritas data');
    
    console.log('\n=== BEST PRACTICES ===');
    console.log('- Gunakan algoritma enkripsi yang sudah teruji (AES, RSA)');
    console.log('- Selalu gunakan salt untuk password hashing');
    console.log('- Gunakan key derivation function untuk generate key dari password');
    console.log('- Implementasikan proper key management');
    console.log('- Gunakan hybrid encryption untuk data besar');
    console.log('- Selalu verifikasi integritas data dengan HMAC atau digital signature');
}

if (require.main === module) {
    main();
}