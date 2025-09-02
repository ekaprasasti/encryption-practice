const crypto = require('crypto');

class AsymmetricEncryption {
    constructor() {
        this.keySize = 2048;
        this.algorithm = 'rsa';
        this.padding = crypto.constants.RSA_PKCS1_OAEP_PADDING;
        this.hashFunction = 'sha256';
    }

    generateKeyPair() {
        return crypto.generateKeyPairSync(this.algorithm, {
            modulusLength: this.keySize,
            publicKeyEncoding: {
                type: 'spki',
                format: 'pem'
            },
            privateKeyEncoding: {
                type: 'pkcs8',
                format: 'pem'
            }
        });
    }

    encrypt(plaintext, publicKey) {
        const buffer = Buffer.from(plaintext, 'utf8');
        const encrypted = crypto.publicEncrypt({
            key: publicKey,
            padding: this.padding,
            oaepHash: this.hashFunction
        }, buffer);
        
        return encrypted.toString('base64');
    }

    decrypt(encryptedData, privateKey) {
        const buffer = Buffer.from(encryptedData, 'base64');
        const decrypted = crypto.privateDecrypt({
            key: privateKey,
            padding: this.padding,
            oaepHash: this.hashFunction
        }, buffer);
        
        return decrypted.toString('utf8');
    }

    sign(data, privateKey) {
        const signature = crypto.sign(this.hashFunction, Buffer.from(data, 'utf8'), {
            key: privateKey,
            padding: crypto.constants.RSA_PKCS1_PSS_PADDING,
        });
        
        return signature.toString('base64');
    }

    verify(data, signature, publicKey) {
        return crypto.verify(
            this.hashFunction,
            Buffer.from(data, 'utf8'),
            {
                key: publicKey,
                padding: crypto.constants.RSA_PKCS1_PSS_PADDING,
            },
            Buffer.from(signature, 'base64')
        );
    }

    encryptLargeData(data, publicKey) {
        const maxChunkSize = (this.keySize / 8) - 42;
        const chunks = [];
        
        for (let i = 0; i < data.length; i += maxChunkSize) {
            const chunk = data.slice(i, i + maxChunkSize);
            chunks.push(this.encrypt(chunk, publicKey));
        }
        
        return chunks;
    }

    decryptLargeData(encryptedChunks, privateKey) {
        let decryptedData = '';
        
        for (const chunk of encryptedChunks) {
            decryptedData += this.decrypt(chunk, privateKey);
        }
        
        return decryptedData;
    }

    hybridEncryption(data, publicKey) {
        const SymmetricEncryption = require('./symmetric-encryption');
        const symEncryption = new SymmetricEncryption();
        
        const sessionKey = symEncryption.generateKey();
        const encryptedData = symEncryption.encrypt(data, sessionKey);
        const encryptedSessionKey = this.encrypt(sessionKey.toString('hex'), publicKey);
        
        return {
            encryptedData,
            encryptedSessionKey
        };
    }

    hybridDecryption(hybridData, privateKey) {
        const SymmetricEncryption = require('./symmetric-encryption');
        const symEncryption = new SymmetricEncryption();
        
        const sessionKeyHex = this.decrypt(hybridData.encryptedSessionKey, privateKey);
        const sessionKey = Buffer.from(sessionKeyHex, 'hex');
        const decryptedData = symEncryption.decrypt(hybridData.encryptedData, sessionKey);
        
        return decryptedData;
    }
}

module.exports = AsymmetricEncryption;