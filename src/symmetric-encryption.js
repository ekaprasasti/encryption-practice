const crypto = require('crypto');

class SymmetricEncryption {
    constructor() {
        this.algorithm = 'aes-256-gcm';
        this.keyLength = 32;
        this.ivLength = 16;
        this.tagLength = 16;
    }

    generateKey() {
        return crypto.randomBytes(this.keyLength);
    }

    generateIV() {
        return crypto.randomBytes(this.ivLength);
    }

    encrypt(plaintext, key) {
        const iv = this.generateIV();
        const cipher = crypto.createCipher(this.algorithm, key, { iv });
        
        let encrypted = cipher.update(plaintext, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        const tag = cipher.getAuthTag();
        
        return {
            encrypted,
            iv: iv.toString('hex'),
            tag: tag.toString('hex')
        };
    }

    decrypt(encryptedData, key) {
        const { encrypted, iv, tag } = encryptedData;
        
        const decipher = crypto.createDecipher(this.algorithm, key, { 
            iv: Buffer.from(iv, 'hex') 
        });
        decipher.setAuthTag(Buffer.from(tag, 'hex'));
        
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        
        return decrypted;
    }

    encryptPersonalData(personalData, password) {
        const salt = crypto.randomBytes(16);
        const key = crypto.scryptSync(password, salt, this.keyLength);
        const encrypted = {
            salt: salt.toString('hex'),
            data: {}
        };
        
        for (const [field, value] of Object.entries(personalData)) {
            encrypted.data[field] = this.encrypt(String(value), key);
        }
        
        return encrypted;
    }

    decryptPersonalData(encryptedData, password) {
        const salt = Buffer.from(encryptedData.salt, 'hex');
        const key = crypto.scryptSync(password, salt, this.keyLength);
        const decrypted = {};
        
        for (const [field, encryptedValue] of Object.entries(encryptedData.data)) {
            decrypted[field] = this.decrypt(encryptedValue, key);
        }
        
        return decrypted;
    }
}

module.exports = SymmetricEncryption;