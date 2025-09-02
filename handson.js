const SymmetricEncryption = require('./src/symmetric-encryption');

function demoSymmetricEncryption() {
  const symEnc = new SymmetricEncryption();
  const password = "password123";

  const personalData = {
    name: "Eka Prasasti",
    alamat: "Jln. Belimbing"
  }

  const encrypted = symEnc.encryptPersonalData(personalData, password)
  console.log("encrypted data: ", encrypted)

  const decrypted = symEnc.decryptPersonalData(encrypted, password)
  console.log("decrypted data: ", decrypted)
}

function main() {
  demoSymmetricEncryption()
}

main()
