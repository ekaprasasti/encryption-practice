const crypto = require('crypto');

class MedicalRecordsSystem {
  constructor() {
    this.algorithm = 'aes-256-gcm';
    this.keyLength = 32;
    // Simulasi database (in real world: PostgreSQL/MongoDB)
    this.database = new Map();
  }

  /**
   * CHALLENGE 1: Implementasikan fungsi untuk generate encryption key dari password
   * Hint: Gunakan crypto.scryptSync dengan random salt
   */
  deriveKeyFromPassword(password) {
    // TODO: Implement this
    // Harus return object { key: Buffer, salt: Buffer }
    const salt = crypto.randomBytes(16)
    const key = crypto.scryptSync(password, salt, 50)

    return {
      key,
      salt
    }
  }

  /**
   * CHALLENGE 2: Enkripsi data pasien
   * Requirements:
   * - Harus mengenkripsi semua field kecuali 'patientId'
   * - Harus menyimpan salt untuk dekripsi nanti
   * - Handle case jika value adalah number/boolean (convert ke string)
   */
  encryptPatientRecord(patientData, password) {
    // patientData structure:
    // {
    //     patientId: "P001",
    //     nama: "John Doe",
    //     nik: "1234567890123456",
    //     umur: 35,
    //     diagnosis: "Hipertensi",
    //     obat: ["Amlodipine", "Captopril"]
    // }

    // TODO: Implement this
    // Return: { patientId, encryptedData, salt, iv }

    const patienData = {
      patientId: "P001",
      nama: "John Doe",
      nik: "1234567890123456",
      umur: 35,
      diagnosis: "Hipertensi",
      obat: ["Amlodipine", "Captopril"]
    }

    const iv = crypto.randomBytes(16)
    const salt = crypto.randomBytes(16)

    const encryptedData = crypto.scryptSync(JSON.stringify(patienData), salt, 16)

    return {
      patientId: patienData.patientId,
      encryptedData,
      iv,
      salt
    }
  }

  /**
   * CHALLENGE 3: Dekripsi data pasien
   */
  decryptPatientRecord(encryptedRecord, password) {
    // TODO: Implement this
    // Harus mengembalikan data ke format original
    const salt = Buffer.from(encryptedRecord.salt, 'hex')
    const key = crypto.scryptSync(password, salt, this.keyLength)
    const dechiper = crypto.createDecipheriv(this.algorithm, key, {
      iv: Buffer.from(encryptedRecord.iv, 'hex')
    })

    const decrypted = dechiper.update(encryptedRecord, 'hex', 'utf8')
    decrypted += dechiper.final('utf8')

    return decrypted
  }

  /**
   * CHALLENGE 4: Save to "database" dengan error handling
   */
  savePatientRecord(patientData, password) {
    try {
      // TODO: 
      // 1. Validasi input (patientId required)
      // 2. Enkripsi data
      // 3. Simpan ke this.database
      // 4. Return success response
      if (!patientData.patientId) return 'error'

      const salt = crypto.randomBytes(this.keyLength)
      const key = crypto.scryptSync(password, salt, this.keyLength)
      const chiper = crypto.createCipheriv(this.algorithm, key)

      const encrypted = chiper.update(patientData, 'utf8', 'hex')
      encrypted += chiper.final('hex')

      this.database.entries(encrypted)
    } catch (error) {
      // TODO: Handle error gracefully
      return 'error'
    }
  }

  /**
   * CHALLENGE 5: Retrieve dari "database"
   */
  getPatientRecord(patientId, password) {
    try {
      // TODO:
      // 1. Check if record exists
      // 2. Get encrypted record
      // 3. Decrypt
      // 4. Return decrypted data

      // saya masih belum mengerti cara get data dari simulasi database

    } catch (error) {
      // TODO: Handle wrong password atau record not found

    }
  }

  /**
   * BONUS CHALLENGE: Search pasien by nama (encrypted search)
   * Ini advanced - coba kalau sudah selesai yang lain
   */
  searchPatientByName(searchName, password) {
    // TODO: Bagaimana search nama kalau semua data terenkripsi?
    // Hint: Mungkin perlu decrypt semua dulu? Atau ada cara lain?

  }
}

// TEST CASES - Jangan diubah
function runTests() {
  console.log('🏥 MEDICAL RECORDS SYSTEM TEST\n');
  const system = new MedicalRecordsSystem();

  // Test Data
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
    // Test 1: Save records
    console.log('TEST 1: Saving patient records...');
    const save1 = system.savePatientRecord(patient1, doctorPassword);
    const save2 = system.savePatientRecord(patient2, doctorPassword);
    console.log('✅ Save successful\n');

    // Test 2: Retrieve with correct password
    console.log('TEST 2: Retrieving with correct password...');
    const retrieved = system.getPatientRecord("P001", doctorPassword);
    console.log('Retrieved:', retrieved);
    console.log('✅ Data matches original:',
      JSON.stringify(retrieved) === JSON.stringify(patient1) ? 'YES' : 'NO');
    console.log();

    // Test 3: Try with wrong password
    console.log('TEST 3: Trying wrong password...');
    try {
      system.getPatientRecord("P001", wrongPassword);
      console.log('❌ Should have failed with wrong password');
    } catch (error) {
      console.log('✅ Correctly rejected wrong password');
    }
    console.log();

    // Test 4: Non-existent record
    console.log('TEST 4: Accessing non-existent record...');
    try {
      system.getPatientRecord("P999", doctorPassword);
      console.log('❌ Should have failed for non-existent record');
    } catch (error) {
      console.log('✅ Correctly handled non-existent record');
    }
    console.log();

    // Test 5: Check encryption (data should not be readable in database)
    console.log('TEST 5: Checking database encryption...');
    const rawData = system.database.get("P001");
    console.log('Is NIK visible in database?',
      JSON.stringify(rawData).includes("1234567890123456") ? '❌ NO! Data leaked!' : '✅ No, properly encrypted');
    console.log();

    // Bonus Test
    console.log('BONUS TEST: Search by name...');
    const searchResult = system.searchPatientByName("John", doctorPassword);
    if (searchResult && searchResult.length > 0) {
      console.log('✅ Search found:', searchResult.length, 'results');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Uncomment to run tests after implementation
runTests();

debug()

module.exports = MedicalRecordsSystem;
