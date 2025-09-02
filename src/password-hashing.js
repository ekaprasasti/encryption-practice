const crypto = require('crypto');

class PasswordHashing {
    constructor() {
        this.saltLength = 32;
        this.iterations = 100000;
        this.keyLength = 64;
        this.digest = 'sha512';
    }

    generateSalt() {
        return crypto.randomBytes(this.saltLength);
    }

    hashPassword(password, salt = null) {
        if (!salt) {
            salt = this.generateSalt();
        }
        
        const hash = crypto.pbkdf2Sync(
            password, 
            salt, 
            this.iterations, 
            this.keyLength, 
            this.digest
        );
        
        return {
            hash: hash.toString('hex'),
            salt: salt.toString('hex'),
            iterations: this.iterations,
            keyLength: this.keyLength,
            digest: this.digest
        };
    }

    verifyPassword(password, storedHash) {
        const salt = Buffer.from(storedHash.salt, 'hex');
        const hash = crypto.pbkdf2Sync(
            password,
            salt,
            storedHash.iterations,
            storedHash.keyLength,
            storedHash.digest
        );
        
        return hash.toString('hex') === storedHash.hash;
    }

    hashWithBcrypt(password) {
        const saltRounds = 12;
        const salt = crypto.randomBytes(16);
        
        return new Promise((resolve, reject) => {
            crypto.scrypt(password, salt, 64, (err, derivedKey) => {
                if (err) reject(err);
                resolve({
                    hash: derivedKey.toString('hex'),
                    salt: salt.toString('hex')
                });
            });
        });
    }

    createSecureHash(data) {
        return crypto.createHash('sha256').update(data).digest('hex');
    }

    createHMAC(data, secret) {
        return crypto.createHmac('sha256', secret).update(data).digest('hex');
    }

    verifyHMAC(data, secret, providedHMAC) {
        const computedHMAC = this.createHMAC(data, secret);
        return crypto.timingSafeEqual(
            Buffer.from(computedHMAC, 'hex'),
            Buffer.from(providedHMAC, 'hex')
        );
    }
}

module.exports = PasswordHashing;