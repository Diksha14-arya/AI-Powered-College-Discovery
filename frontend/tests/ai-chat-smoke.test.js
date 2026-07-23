const assert = require('node:assert/strict');
const test = require('node:test');

const baseUrl = process.env.AI_CHAT_BASE_URL || 'http://localhost:3000';

test('chat endpoint returns a college-aware reply for a specific college query', async () => {
  const response = await fetch(`${baseUrl}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Tell me about IIT Bombay' })
  });

  assert.equal(response.status, 200, `Expected 200 but received ${response.status}`);
  const payload = await response.json();
  assert.ok(payload.reply, 'Expected a non-empty reply');
  assert.match(payload.reply.toLowerCase(), /iit bombay|location|nirf|rating|fees|placement/i);
});
