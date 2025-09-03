const crypto = require('crypto');

console.log('=== PRACTICE EXERCISES - LEVEL APPLY ===\n');

// ==================================
// EXERCISE 1: Fix the Broken Code
// ==================================
console.log('EXERCISE 1: Fix this broken encryption function');
console.log('-------------------------------------------');

// ❌ BROKEN CODE - FIX THIS!
function brokenEncrypt(data, password) {
    // Student mistake: using scryptSync for encryption
    const encrypted = crypto.scryptSync(data, 'salt', 32);
    return encrypted;
}

// ✅ YOUR TASK: Fix the function above
function fixedEncrypt(data, password) {
    // TODO: Implement correct encryption
    // Hint: You need:
    // 1. salt + scryptSync untuk derive key
    // 2. iv + createCipheriv untuk setup cipher
    // 3. cipher.update + final untuk encrypt
    
    // Your code here:
    
}

// TEST YOUR FIX
try {
    const testData = "Secret: 1234567890";
    const testPass = "myPassword";
    
    console.log('Testing broken version...');
    const broken = brokenEncrypt(testData, testPass);
    console.log('Broken output:', broken.toString('hex').substring(0, 30) + '...');
    console.log('⚠️  This is NOT encrypted data, it\'s a derived key!\n');
    
    // Uncomment when ready to test your fix
    // console.log('Testing fixed version...');
    // const fixed = fixedEncrypt(testData, testPass);
    // console.log('Fixed output:', fixed);
    // console.log('✅ Properly encrypted!\n');
} catch (e) {
    console.log('Error:', e.message, '\n');
}

// ==================================
// EXERCISE 2: Complete the Medical Record
// ==================================
console.log('EXERCISE 2: Implement saveAndRetrieve');
console.log('--------------------------------------');

class SimplePatientDB {
    constructor() {
        this.storage = new Map();
    }
    
    // TODO: Complete this method
    savePatient(patientData, password) {
        // Requirements:
        // 1. patientId should NOT be encrypted
        // 2. All other fields MUST be encrypted
        // 3. Store in this.storage using patientId as key
        // 4. Must be retrievable with correct password
        
        // Your code here:
        
    }
    
    // TODO: Complete this method
    getPatient(patientId, password) {
        // Requirements:
        // 1. Get from this.storage
        // 2. Decrypt all fields except patientId
        // 3. Return original structure
        // 4. Throw error if wrong password
        
        // Your code here:
        
    }
}

// TEST
const db = new SimplePatientDB();
const patient = {
    patientId: "P123",
    name: "Jane Doe",
    condition: "Diabetes"
};

try {
    // Uncomment to test
    // db.savePatient(patient, "doctorPass");
    // const retrieved = db.getPatient("P123", "doctorPass");
    // console.log('Saved & Retrieved:', retrieved);
    // console.log('Match?', JSON.stringify(patient) === JSON.stringify(retrieved));
} catch (e) {
    console.log('Error:', e.message);
}

// ==================================
// EXERCISE 3: Password vs Data Encryption
// ==================================
console.log('\nEXERCISE 3: Choose the right technique');
console.log('---------------------------------------');

// Scenario: You have these requirements
const requirements = {
    a: "Store user's login password",
    b: "Store user's credit card number (need to show last 4 digits)",
    c: "Create tamper-proof audit log",
    d: "Send medical record to another doctor"
};

// TODO: Fill in the correct technique for each
const solutions = {
    a: "?", // hash / symmetric / asymmetric ?
    b: "?", // hash / symmetric / asymmetric ?
    c: "?", // hash / symmetric / asymmetric ?
    d: "?"  // hash / symmetric / asymmetric / hybrid ?
};

console.log('Your answers:', solutions);
console.log('Correct answers will be revealed after you try!\n');

// ==================================
// EXERCISE 4: Debug the Decryption
// ==================================
console.log('EXERCISE 4: Debug why decryption fails');
console.log('---------------------------------------');

function mysteryEncrypt(data, password) {
    const salt = Buffer.from('fixed-salt');
    const key = crypto.scryptSync(password, salt, 32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return {
        data: encrypted,
        iv: iv.toString('hex')
        // Hmm, something might be missing here...
    };
}

function mysteryDecrypt(encrypted, password) {
    const salt = Buffer.from('fixed-salt');
    const key = crypto.scryptSync(password, salt, 32);
    const iv = Buffer.from(encrypted.iv, 'hex');
    
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    // This will fail... why?
    
    let decrypted = decipher.update(encrypted.data, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
}

// TEST
try {
    const enc = mysteryEncrypt("Test data", "pass");
    console.log('Encrypted successfully');
    
    // This will throw an error - can you fix it?
    // const dec = mysteryDecrypt(enc, "pass");
    // console.log('Decrypted:', dec);
} catch (e) {
    console.log('Decryption error:', e.message);
    console.log('Hint: GCM mode needs something special...\n');
}

// ==================================
// MINI PROJECT: Secure Note App
// ==================================
console.log('MINI PROJECT: Build a Secure Note App');
console.log('--------------------------------------');
console.log('Requirements:');
console.log('1. Users can save encrypted notes');
console.log('2. Each user has their own password');
console.log('3. Notes are searchable by title (think about this!)');
console.log('4. Export/Import notes securely\n');

class SecureNoteApp {
    constructor() {
        this.users = new Map();
        this.notes = new Map();
    }
    
    // TODO: Implement these methods
    registerUser(username, password) {
        // Hash password and store
    }
    
    login(username, password) {
        // Verify password
    }
    
    saveNote(username, password, noteTitle, noteContent) {
        // Encrypt and save note
    }
    
    getNote(username, password, noteTitle) {
        // Retrieve and decrypt note
    }
    
    searchNotes(username, password, searchTerm) {
        // How to search encrypted titles?
    }
}

// ==================================
// REFLECTION QUESTIONS
// ==================================
console.log('REFLECTION QUESTIONS:');
console.log('--------------------');
console.log('After completing exercises, answer these:');
console.log('1. Why did Exercise 1 fail with scryptSync?');
console.log('2. In Exercise 2, why keep patientId unencrypted?');
console.log('3. In Exercise 4, what was missing? (Hint: GCM)');
console.log('4. For Mini Project, how would you make titles searchable?');
console.log('   Option A: Decrypt all titles for each search');
console.log('   Option B: Store titles unencrypted');
console.log('   Option C: Use deterministic encryption for titles');
console.log('   Option D: Create an encrypted search index');

// ==================================
// ANSWERS (Uncomment after trying)
// ==================================
/*
console.log('\n=== ANSWERS ===\n');

console.log('Exercise 1 Fix:');
console.log('- scryptSync is for key derivation, NOT encryption');
console.log('- Need: salt → key → cipher → encrypt');

console.log('\nExercise 3 Solutions:');
console.log('a: hash (passwords should never be reversible)');
console.log('b: symmetric (need to decrypt for display)');
console.log('c: hash/HMAC (for integrity verification)');
console.log('d: hybrid or asymmetric (key exchange problem)');

console.log('\nExercise 4 Fix:');
console.log('- Missing: authTag from GCM mode');
console.log('- Add to return: authTag: cipher.getAuthTag().toString("hex")');
console.log('- Add to decrypt: decipher.setAuthTag(Buffer.from(encrypted.authTag, "hex"))');

console.log('\nMini Project Search Solutions:');
console.log('- Option A: Works but slow for many notes');
console.log('- Option B: Breaks privacy');
console.log('- Option C: Same title = same ciphertext (risky)');
console.log('- Option D: Best but complex (encrypted indexes)');
*/