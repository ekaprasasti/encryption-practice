// File untuk explore crypto.scryptSync di Node.js

const crypto = require('crypto');

console.log('=== EXPLORING crypto.scryptSync ===\n');

// 1. Lihat signature function
console.log('1. FUNCTION SIGNATURE:');
console.log(crypto.scryptSync.toString());
console.log();

// 2. Lihat parameters yang dibutuhkan
console.log('2. PARAMETERS:');
console.log('- password: string/Buffer/TypedArray/DataView');
console.log('- salt: string/Buffer/TypedArray/DataView');
console.log('- keylen: number (panjang key yang diinginkan)');
console.log('- options (optional): { N, r, p, maxmem }');
console.log();

// 3. Basic usage examples
console.log('3. BASIC EXAMPLES:');
console.log('-------------------');

// Example 1: Simple usage
const password = 'myPassword123';
const salt = crypto.randomBytes(16);
const key1 = crypto.scryptSync(password, salt, 32);
console.log('Simple usage:');
console.log(`password: "${password}"`);
console.log(`salt: ${salt.toString('hex').substring(0, 20)}...`);
console.log(`key (32 bytes): ${key1.toString('hex').substring(0, 40)}...`);
console.log();

// Example 2: With string salt
const key2 = crypto.scryptSync(password, 'my-salt-string', 32);
console.log('With string salt:');
console.log(`salt: "my-salt-string"`);
console.log(`key: ${key2.toString('hex').substring(0, 40)}...`);
console.log();

// Example 3: Different key lengths
console.log('Different key lengths:');
const key16 = crypto.scryptSync(password, salt, 16);
const key32 = crypto.scryptSync(password, salt, 32);
const key64 = crypto.scryptSync(password, salt, 64);
console.log(`16 bytes: ${key16.toString('hex').substring(0, 30)}...`);
console.log(`32 bytes: ${key32.toString('hex').substring(0, 30)}...`);
console.log(`64 bytes: ${key64.toString('hex').substring(0, 30)}...`);
console.log();

// 4. Advanced usage with options
console.log('4. ADVANCED WITH OPTIONS:');
console.log('-------------------------');
const options = {
    N: 16384,  // CPU/memory cost (must be power of 2)
    r: 8,      // Block size
    p: 1,      // Parallelization
    maxmem: 32 * 1024 * 1024  // Max memory (32MB)
};

const key3 = crypto.scryptSync(password, salt, 32, options);
console.log('With custom options:');
console.log('Options:', options);
console.log(`key: ${key3.toString('hex').substring(0, 40)}...`);
console.log();

// 5. Error handling
console.log('5. ERROR HANDLING:');
console.log('------------------');
try {
    // Invalid keylen
    crypto.scryptSync(password, salt, 0);
} catch (error) {
    console.log('Error with keylen=0:', error.message);
}

try {
    // Invalid N (not power of 2)
    crypto.scryptSync(password, salt, 32, { N: 100 });
} catch (error) {
    console.log('Error with N=100:', error.message);
}
console.log();

// 6. Performance comparison
console.log('6. PERFORMANCE COMPARISON:');
console.log('--------------------------');

// Fast (low cost)
console.time('Low cost (N=1024)');
crypto.scryptSync(password, salt, 32, { N: 1024 });
console.timeEnd('Low cost (N=1024)');

// Medium cost (default)
console.time('Default cost (N=16384)');
crypto.scryptSync(password, salt, 32);
console.timeEnd('Default cost (N=16384)');

// High cost (more secure but slower)
// console.time('High cost (N=32768)');
// crypto.scryptSync(password, salt, 32, { N: 32768 });
// console.timeEnd('High cost (N=32768)');
console.log();

// 7. Practical implementation
console.log('7. PRACTICAL IMPLEMENTATION:');
console.log('----------------------------');

function deriveKey(password, saltLength = 16) {
    const salt = crypto.randomBytes(saltLength);
    const key = crypto.scryptSync(password, salt, 32);
    
    return {
        key: key,
        salt: salt,
        // For storage/transmission
        keyHex: key.toString('hex'),
        saltHex: salt.toString('hex')
    };
}

function deriveKeyWithKnownSalt(password, saltHex) {
    const salt = Buffer.from(saltHex, 'hex');
    const key = crypto.scryptSync(password, salt, 32);
    return key;
}

// Test practical implementation
const derived = deriveKey('testPassword');
console.log('Derived key object:');
console.log('- key (Buffer):', derived.key);
console.log('- salt (Buffer):', derived.salt);
console.log('- keyHex:', derived.keyHex.substring(0, 40) + '...');
console.log('- saltHex:', derived.saltHex);

// Verify we can recreate the same key with same salt
const recreatedKey = deriveKeyWithKnownSalt('testPassword', derived.saltHex);
console.log('\nKey recreation successful:', recreatedKey.equals(derived.key));

console.log('\n=== END OF EXPLORATION ===');