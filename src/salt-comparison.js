const crypto = require('crypto');

console.log('=== DEMONSTRASI PERBEDAAN HARDCODED VS RANDOM SALT ===\n');

function demonstrateHardcodedSalt() {
    console.log('1. HARDCODED SALT (TIDAK AMAN)');
    console.log('--------------------------------');
    
    const password = 'myPassword123';
    const salt = 'salt'; // Salt yang sama untuk semua user - TIDAK AMAN!
    
    // Simulasi 3 user dengan password yang sama
    const user1 = { name: 'Alice', password: password };
    const user2 = { name: 'Bob', password: password };
    const user3 = { name: 'Charlie', password: password };
    
    // Generate key dengan salt yang sama
    const key1 = crypto.scryptSync(user1.password, salt, 32);
    const key2 = crypto.scryptSync(user2.password, salt, 32);
    const key3 = crypto.scryptSync(user3.password, salt, 32);
    
    console.log(`${user1.name} - Key: ${key1.toString('hex').substring(0, 20)}...`);
    console.log(`${user2.name} - Key: ${key2.toString('hex').substring(0, 20)}...`);
    console.log(`${user3.name} - Key: ${key3.toString('hex').substring(0, 20)}...`);
    
    console.log('\n⚠️  MASALAH: Semua key IDENTIK karena password & salt sama!');
    console.log('Hacker bisa gunakan rainbow table untuk crack semua sekaligus!\n');
}

function demonstrateRandomSalt() {
    console.log('2. RANDOM SALT (AMAN)');
    console.log('---------------------');
    
    const password = 'myPassword123';
    
    // Simulasi 3 user dengan password yang sama tapi salt berbeda
    const user1 = { 
        name: 'Alice', 
        password: password,
        salt: crypto.randomBytes(16)
    };
    const user2 = { 
        name: 'Bob', 
        password: password,
        salt: crypto.randomBytes(16)
    };
    const user3 = { 
        name: 'Charlie', 
        password: password,
        salt: crypto.randomBytes(16)
    };
    
    // Generate key dengan salt yang berbeda
    const key1 = crypto.scryptSync(user1.password, user1.salt, 32);
    const key2 = crypto.scryptSync(user2.password, user2.salt, 32);
    const key3 = crypto.scryptSync(user3.password, user3.salt, 32);
    
    console.log(`${user1.name} - Salt: ${user1.salt.toString('hex').substring(0, 10)}... Key: ${key1.toString('hex').substring(0, 20)}...`);
    console.log(`${user2.name} - Salt: ${user2.salt.toString('hex').substring(0, 10)}... Key: ${key2.toString('hex').substring(0, 20)}...`);
    console.log(`${user3.name} - Salt: ${user3.salt.toString('hex').substring(0, 10)}... Key: ${key3.toString('hex').substring(0, 20)}...`);
    
    console.log('\n✅ AMAN: Setiap key BERBEDA meski password sama!');
    console.log('Rainbow table tidak berguna, hacker harus crack satu per satu!\n');
}

function demonstrateProperImplementation() {
    console.log('3. IMPLEMENTASI YANG BENAR');
    console.log('---------------------------');
    
    class SecureEncryption {
        encryptData(data, password) {
            // Generate random salt untuk setiap enkripsi
            const salt = crypto.randomBytes(16);
            const key = crypto.scryptSync(password, salt, 32);
            
            // Simulasi enkripsi (simplified)
            const iv = crypto.randomBytes(16);
            const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
            let encrypted = cipher.update(data, 'utf8', 'hex');
            encrypted += cipher.final('hex');
            
            // Return encrypted data WITH salt (untuk dekripsi nanti)
            return {
                encrypted: encrypted,
                salt: salt.toString('hex'),
                iv: iv.toString('hex')
            };
        }
        
        decryptData(encryptedObject, password) {
            // Gunakan salt yang disimpan untuk generate key yang sama
            const salt = Buffer.from(encryptedObject.salt, 'hex');
            const key = crypto.scryptSync(password, salt, 32);
            
            // Dekripsi
            const iv = Buffer.from(encryptedObject.iv, 'hex');
            const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
            let decrypted = decipher.update(encryptedObject.encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            
            return decrypted;
        }
    }
    
    const secureEnc = new SecureEncryption();
    const sensitiveData = 'Nomor KTP: 1234567890123456';
    const password = 'userPassword123';
    
    // Enkripsi
    const encrypted = secureEnc.encryptData(sensitiveData, password);
    console.log('Data terenkripsi:', encrypted.encrypted.substring(0, 30) + '...');
    console.log('Salt (disimpan bersama data):', encrypted.salt);
    
    // Dekripsi
    const decrypted = secureEnc.decryptData(encrypted, password);
    console.log('Data terdekripsi:', decrypted);
    
    console.log('\n✅ Salt disimpan bersama encrypted data untuk dekripsi nanti');
}

function demonstrateAttackScenario() {
    console.log('\n4. SKENARIO SERANGAN');
    console.log('---------------------');
    
    console.log('HARDCODED SALT:');
    console.log('Jika database bocor dengan 1 juta user:');
    console.log('- Hacker buat 1 rainbow table dengan salt "salt"');
    console.log('- Crack semua password sekaligus');
    console.log('- Waktu: Beberapa jam untuk semua\n');
    
    console.log('RANDOM SALT:');
    console.log('Jika database bocor dengan 1 juta user:');
    console.log('- Hacker harus crack SETIAP password individual');
    console.log('- Tidak bisa pakai rainbow table');
    console.log('- Waktu: Tahun atau dekade untuk semua');
}

// Run demonstrations
demonstrateHardcodedSalt();
demonstrateRandomSalt();
demonstrateProperImplementation();
demonstrateAttackScenario();

console.log('\n=== KESIMPULAN ===');
console.log('1. SELALU gunakan random salt untuk setiap enkripsi/hash');
console.log('2. Simpan salt bersama encrypted data (salt tidak perlu dirahasiakan)');
console.log('3. Salt mencegah rainbow table attack');
console.log('4. Salt membuat setiap hash unik meski password sama');