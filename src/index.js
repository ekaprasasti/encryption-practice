const SymmetricEncryption = require('./symmetric-encryption');
const PasswordHashing = require('./password-hashing');
const AsymmetricEncryption = require('./asymmetric-encryption');

class PrivacyEncryption {
    constructor() {
        this.symmetricEncryption = new SymmetricEncryption();
        this.passwordHashing = new PasswordHashing();
        this.asymmetricEncryption = new AsymmetricEncryption();
    }

    encryptPersonalData(data, password) {
        return this.symmetricEncryption.encryptPersonalData(data, password);
    }

    decryptPersonalData(encryptedData, password) {
        return this.symmetricEncryption.decryptPersonalData(encryptedData, password);
    }

    hashPassword(password) {
        return this.passwordHashing.hashPassword(password);
    }

    verifyPassword(password, hashedPassword) {
        return this.passwordHashing.verifyPassword(password, hashedPassword);
    }

    generateKeyPair() {
        return this.asymmetricEncryption.generateKeyPair();
    }

    encryptWithPublicKey(data, publicKey) {
        return this.asymmetricEncryption.encrypt(data, publicKey);
    }

    decryptWithPrivateKey(encryptedData, privateKey) {
        return this.asymmetricEncryption.decrypt(encryptedData, privateKey);
    }

    signData(data, privateKey) {
        return this.asymmetricEncryption.sign(data, privateKey);
    }

    verifySignature(data, signature, publicKey) {
        return this.asymmetricEncryption.verify(data, signature, publicKey);
    }

    hybridEncrypt(data, publicKey) {
        return this.asymmetricEncryption.hybridEncryption(data, publicKey);
    }

    hybridDecrypt(hybridData, privateKey) {
        return this.asymmetricEncryption.hybridDecryption(hybridData, privateKey);
    }

    createSecureHash(data) {
        return this.passwordHashing.createSecureHash(data);
    }

    createHMAC(data, secret) {
        return this.passwordHashing.createHMAC(data, secret);
    }

    verifyHMAC(data, secret, hmac) {
        return this.passwordHashing.verifyHMAC(data, secret, hmac);
    }
}

module.exports = {
    PrivacyEncryption,
    SymmetricEncryption,
    PasswordHashing,
    AsymmetricEncryption
};