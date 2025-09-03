const crypto = require('crypto');

class MedicalRecordsSystem {
  constructor() {
    this.algorithm = 'aes-256-gcm';
    this.keyLength = 32;
    this.database = new Map();
  }

  /**
   * CHALLENGE 1: CORRECT ✅
   */
  deriveKeyFromPassword(password) {
    const salt = crypto.randomBytes(16);
    const key = crypto.scryptSync(password, salt, this.keyLength); // 32, not 50!
    
    return {
      key: key,
      salt: salt
    };
  }

  /**
   * CHALLENGE 2: CORRECT ✅
   */
  encryptPatientRecord(patientData, password) {
    // Step 1: Derive key from password
    const { key, salt } = this.deriveKeyFromPassword(password);
    
    // Step 2: Generate IV for AES
    const iv = crypto.randomBytes(16);
    
    // Step 3: Create cipher with AES-256-GCM
    const cipher = crypto.createCipheriv(this.algorithm, key, iv);
    
    // Step 4: Prepare data to encrypt (exclude patientId)
    const dataToEncrypt = {};
    for (const [field, value] of Object.entries(patientData)) {
      if (field !== 'patientId') {
        // Convert arrays/numbers to string
        dataToEncrypt[field] = typeof value === 'object' ? JSON.stringify(value) : String(value);
      }
    }
    
    // Step 5: Encrypt the data
    const jsonData = JSON.stringify(dataToEncrypt);
    let encrypted = cipher.update(jsonData, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Step 6: Get auth tag (for GCM mode)
    const authTag = cipher.getAuthTag();
    
    // Return everything needed for decryption
    return {
      patientId: patientData.patientId,
      encryptedData: encrypted,
      salt: salt.toString('hex'),
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  }

  /**
   * CHALLENGE 3: CORRECT ✅
   */
  decryptPatientRecord(encryptedRecord, password) {
    // Step 1: Recreate the same key using password + stored salt
    const salt = Buffer.from(encryptedRecord.salt, 'hex');
    const key = crypto.scryptSync(password, salt, this.keyLength);
    
    // Step 2: Create decipher
    const iv = Buffer.from(encryptedRecord.iv, 'hex');
    const decipher = crypto.createDecipheriv(this.algorithm, key, iv);
    
    // Step 3: Set auth tag (for GCM mode)
    const authTag = Buffer.from(encryptedRecord.authTag, 'hex');
    decipher.setAuthTag(authTag);
    
    // Step 4: Decrypt
    let decrypted = decipher.update(encryptedRecord.encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    // Step 5: Parse JSON and restore original types
    const decryptedData = JSON.parse(decrypted);
    
    // Step 6: Restore original data structure
    const result = {
      patientId: encryptedRecord.patientId
    };
    
    for (const [field, value] of Object.entries(decryptedData)) {
      // Try to parse arrays back
      try {
        const parsed = JSON.parse(value);
        result[field] = parsed;
      } catch {
        // If not JSON, check if it's a number
        result[field] = isNaN(value) ? value : Number(value);
      }
    }
    
    return result;
  }

  /**
   * CHALLENGE 4: CORRECT ✅
   */
  savePatientRecord(patientData, password) {
    try {
      // 1. Validate input
      if (!patientData || !patientData.patientId) {
        throw new Error('Patient ID is required');
      }
      
      // 2. Encrypt data
      const encryptedRecord = this.encryptPatientRecord(patientData, password);
      
      // 3. Save to database (Map)
      // Map syntax: set(key, value), not entries()!
      this.database.set(patientData.patientId, encryptedRecord);
      
      // 4. Return success
      return {
        success: true,
        message: `Patient ${patientData.patientId} saved successfully`
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * CHALLENGE 5: CORRECT ✅
   */
  getPatientRecord(patientId, password) {
    try {
      // 1. Check if record exists
      if (!this.database.has(patientId)) {
        throw new Error('Record not found');
      }
      
      // 2. Get encrypted record
      const encryptedRecord = this.database.get(patientId);
      
      // 3. Decrypt (will throw error if wrong password)
      const decryptedData = this.decryptPatientRecord(encryptedRecord, password);
      
      // 4. Return decrypted data
      return decryptedData;
      
    } catch (error) {
      // Differentiate between wrong password and not found
      if (error.message === 'Record not found') {
        throw error;
      } else {
        throw new Error('Invalid password or corrupted data');
      }
    }
  }

  /**
   * BONUS: Search implementation
   */
  searchPatientByName(searchName, password) {
    const results = [];
    
    // Decrypt all records and search
    for (const [patientId, encryptedRecord] of this.database) {
      try {
        const decrypted = this.decryptPatientRecord(encryptedRecord, password);
        if (decrypted.nama && decrypted.nama.toLowerCase().includes(searchName.toLowerCase())) {
          results.push(decrypted);
        }
      } catch {
        // Skip if decryption fails
      }
    }
    
    return results;
  }
}

// TEST CASES
function runTests() {
  console.log('🏥 MEDICAL RECORDS SYSTEM TEST\n');
  const system = new MedicalRecordsSystem();
  
  const patient1 = {
    patientId: "P001",
    nama: "John Doe",
    nik: "1234567890123456",
    umur: 35,
    diagnosis: "Hipertensi",
    obat: ["Amlodipine", "Captopril"]
  };
  
  const patient2 = {
    patientId: "P002",
    nama: "Jane Smith",
    nik: "9876543210987654",
    umur: 28,
    diagnosis: "Diabetes Type 2",
    obat: ["Metformin"]
  };
  
  const doctorPassword = "SecurePass123!";
  const wrongPassword = "WrongPass456";
  
  try {
    // Test 1
    console.log('TEST 1: Saving patient records...');
    const save1 = system.savePatientRecord(patient1, doctorPassword);
    const save2 = system.savePatientRecord(patient2, doctorPassword);
    console.log('✅ Save successful\n');
    
    // Test 2
    console.log('TEST 2: Retrieving with correct password...');
    const retrieved = system.getPatientRecord("P001", doctorPassword);
    console.log('Retrieved:', retrieved);
    console.log('✅ Data matches original:',
      JSON.stringify(retrieved) === JSON.stringify(patient1) ? 'YES' : 'NO');
    console.log();
    
    // Test 3
    console.log('TEST 3: Trying wrong password...');
    try {
      system.getPatientRecord("P001", wrongPassword);
      console.log('❌ Should have failed with wrong password');
    } catch (error) {
      console.log('✅ Correctly rejected wrong password');
    }
    console.log();
    
    // Test 4
    console.log('TEST 4: Accessing non-existent record...');
    try {
      system.getPatientRecord("P999", doctorPassword);
      console.log('❌ Should have failed for non-existent record');
    } catch (error) {
      console.log('✅ Correctly handled non-existent record');
    }
    console.log();
    
    // Test 5
    console.log('TEST 5: Checking database encryption...');
    const rawData = system.database.get("P001");
    console.log('Is NIK visible in database?',
      JSON.stringify(rawData).includes("1234567890123456") ? '❌ NO! Data leaked!' : '✅ No, properly encrypted');
    console.log();
    
    // Bonus
    console.log('BONUS TEST: Search by name...');
    const searchResult = system.searchPatientByName("John", doctorPassword);
    if (searchResult && searchResult.length > 0) {
      console.log('✅ Search found:', searchResult.length, 'results');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

runTests();

module.exports = MedicalRecordsSystem;