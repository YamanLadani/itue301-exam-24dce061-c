/**
 * Helper script to measure GET /api/v1/doctors response times for Cache MISS vs HIT.
 * Usage: node scripts/measureCache.js
 * Ensure the backend server is running and seeded first.
 */

const BASE_URL = process.env.API_URL || 'http://localhost:5000/api/v1';

async function timedGetDoctors() {
  const start = performance.now();
  const res = await fetch(`${BASE_URL}/doctors`);
  await res.json();
  const elapsedMs = Number((performance.now() - start).toFixed(2));
  const xCache = res.headers.get('x-cache') || 'NONE';
  return { xCache, elapsedMs, status: res.status };
}

async function run() {
  // Login as seeded doctor so we can call PATCH /doctors/:id to clear the cache between MISS runs
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'doctor@medislot.com',
      password: 'Doctor@123',
    }),
  });

  if (!loginRes.ok) {
    throw new Error(`Doctor login failed with status ${loginRes.status}`);
  }

  const loginData = await loginRes.json();
  const doctorToken = loginData.token;

  const initRes = await fetch(`${BASE_URL}/doctors`);
  const initData = await initRes.json();
  const firstDoctor = initData.data?.[0];
  if (!firstDoctor) {
    throw new Error('No doctors found. Run npm run seed first.');
  }

  const missResults = [];
  const hitResults = [];

  for (let i = 1; i <= 3; i += 1) {
    // Toggle twice so availability stays unchanged while invalidating 'doctors:all' cache
    await fetch(`${BASE_URL}/doctors/${firstDoctor._id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${doctorToken}` },
    });
    await fetch(`${BASE_URL}/doctors/${firstDoctor._id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${doctorToken}` },
    });

    const miss = await timedGetDoctors();
    missResults.push(miss);

    const hit = await timedGetDoctors();
    hitResults.push(hit);

    console.log(
      `Run ${i}: MISS -> X-Cache=${miss.xCache}, ${miss.elapsedMs} ms | HIT -> X-Cache=${hit.xCache}, ${hit.elapsedMs} ms`
    );
  }

  const avgMiss = Number(
    (missResults.reduce((sum, r) => sum + r.elapsedMs, 0) / missResults.length).toFixed(2)
  );
  const avgHit = Number(
    (hitResults.reduce((sum, r) => sum + r.elapsedMs, 0) / hitResults.length).toFixed(2)
  );

  console.log('\n--- Summary ---');
  console.log('MISS times (ms):', missResults.map((r) => r.elapsedMs).join(', '), '| Avg:', avgMiss, 'ms');
  console.log('HIT  times (ms):', hitResults.map((r) => r.elapsedMs).join(', '), '| Avg:', avgHit, 'ms');
}

run().catch((err) => {
  console.error('Cache measurement failed:', err.message);
  process.exit(1);
});
