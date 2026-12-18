const fs = require('fs');
const path = require('path');

const REGISTRATIONS_FILE = path.join(__dirname, 'data', 'registrations.json');

function readRegistrations() {
    try {
        const raw = fs.readFileSync(REGISTRATIONS_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function writeRegistrations(list) {
    fs.mkdirSync(path.dirname(REGISTRATIONS_FILE), { recursive: true });
    fs.writeFileSync(REGISTRATIONS_FILE, JSON.stringify(list, null, 2));
}

function deleteRegistrationByIdentity({ id, email }) {
    const normalizedId = String(id || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedId && !normalizedEmail) {
        return false;
    }

    const list = readRegistrations();
    const next = list.filter((entry) => {
        const matchesId = normalizedId && String(entry.id || '') === normalizedId;
        const matchesEmail = normalizedEmail && String(entry.email || '').toLowerCase() === normalizedEmail;
        return !(matchesId || matchesEmail);
    });

    if (next.length !== list.length) {
        writeRegistrations(next);
        return true;
    }

    return false;
}

module.exports = {
    REGISTRATIONS_FILE,
    readRegistrations,
    writeRegistrations,
    deleteRegistrationByIdentity
};
