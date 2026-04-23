document.addEventListener('DOMContentLoaded', () => {
    const encryptBtn = document.getElementById('encryptBtn');
    const decryptBtn = document.getElementById('decryptBtn');
    const hashBtn = document.getElementById('hashBtn');
    const copyBtn = document.getElementById('copyBtn');

    encryptBtn.addEventListener('click', () => processData('/api/encrypt'));
    decryptBtn.addEventListener('click', () => processData('/api/decrypt'));
    hashBtn.addEventListener('click', () => processData('/api/hash', true));

    copyBtn.addEventListener('click', () => {
        const output = document.getElementById('outputText');
        if (output.value) {
            navigator.clipboard.writeText(output.value)
                .then(() => alert('Copied to clipboard!'))
                .catch(() => alert('Failed to copy.'));
        }
    });
});

async function processData(endpoint, isHash = false) {
    const text = document.getElementById('inputText').value.trim();
    let algorithm = document.getElementById('algorithm').value;
    const key = document.getElementById('key').value.trim();
    const outputElement = document.getElementById('outputText');

    // Validations
    if (!text) {
        alert("Please enter input text.");
        return;
    }
    if (isHash && algorithm !== 'sha256') {
        algorithm = 'sha256'; // Enforce for hashing
    } else if (!isHash && algorithm === 'sha256') {
        alert("SHA-256 is for hashing only. Use the Hash button.");
        return;
    }

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, algorithm, key })
        });

        const data = await response.json();

        if (response.ok) {
            outputElement.value = data.result;
        } else {
            alert(`Error: ${data.error}`);
        }
    } catch (error) {
        alert("An error occurred while connecting to the server.");
        console.error(error);
    }
}
