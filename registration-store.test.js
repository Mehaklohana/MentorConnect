const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { readRegistrations, deleteRegistrationByIdentity } = require('./registration-store');

const regPath = path.join(__dirname, 'data', 'registrations.json');

test('deleteRegistrationByIdentity removes a deleted user from the registration feed', () => {
  const original = fs.readFileSync(regPath, 'utf8');

  try {
    const fixture = [
      { id: 'user-123', firstName: 'jon', lastName: 'akr', email: 'jon@gmail.com', role: 'student', seen: false },
      { id: 'user-456', firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com', role: 'mentor', seen: true }
    ];
    fs.writeFileSync(regPath, JSON.stringify(fixture, null, 2));

    const removed = deleteRegistrationByIdentity({ id: 'user-123', email: 'jon@gmail.com' });

    assert.equal(removed, true);
    const remaining = readRegistrations();
    assert.deepEqual(remaining.map(r => r.email), ['jane@example.com']);
  } finally {
    fs.writeFileSync(regPath, original);
  }
});
