const express = require('express');
const cors = require('cors');
const cryptojs = require('crypto-js');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Encryption Endpoint
app.post('/api/encrypt', (req, res) => {
    const { text, algorithm, key } = req.body;
    let result = '';

    if (!text || !algorithm) {
        return res.status(400).json({ error: 'Text and algorithm are required.' });
    }

    try {
        switch (algorithm) {
            case 'aes':
                result = cryptojs.AES.encrypt(text, key || 'default_secret').toString();
                break;
            case 'caesar':
                const shift = parseInt(key) || 3;
                result = text.replace(/[a-zA-Z]/g, (char) => {
                    const base = char <= 'Z' ? 65 : 97;
                    return String.fromCharCode(((char.charCodeAt(0) - base + shift) % 26) + base);
                });
                break;
            case 'base64':
                result = Buffer.from(text).toString('base64');
                break;
            default:
                return res.status(400).json({ error: 'Unsupported algorithm.' });
        }
        res.json({ result });
    } catch (err) {
        res.status(500).json({ error: 'Encryption failed.' });
    }
});

// Decryption Endpoint (Bonus)
app.post('/api/decrypt', (req, res) => {
    const { text, algorithm, key } = req.body;
    let result = '';

    if (!text || !algorithm) {
        return res.status(400).json({ error: 'Ciphertext and algorithm are required.' });
    }

    try {
        switch (algorithm) {
            case 'aes':
                const bytes = cryptojs.AES.decrypt(text, key || 'default_secret');
                result = bytes.toString(cryptojs.enc.Utf8);
                break;
            case 'caesar':
                const shift = parseInt(key) || 3;
                result = text.replace(/[a-zA-Z]/g, (char) => {
                    const base = char <= 'Z' ? 65 : 97;
                    return String.fromCharCode(((char.charCodeAt(0) - base - shift + 26) % 26) + base);
                });
                break;
            case 'base64':
                result = Buffer.from(text, 'base64').toString('ascii');
                break;
            default:
                return res.status(400).json({ error: 'Unsupported algorithm.' });
        }
        res.json({ result });
    } catch (err) {
        res.status(500).json({ error: 'Decryption failed.' });
    }
});

// Hashing Endpoint (Bonus)
app.post('/api/hash', (req, res) => {
    const { text, algorithm } = req.body;
    let result = '';

    if (!text || !algorithm) {
        return res.status(400).json({ error: 'Text and algorithm are required.' });
    }

    if (algorithm === 'sha256') {
        result = cryptojs.SHA256(text).toString();
        return res.json({ result });
    }

    return res.status(400).json({ error: 'Unsupported hashing algorithm.' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
