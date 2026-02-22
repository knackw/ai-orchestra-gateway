/**
 * k6 Load Testing Script for AI Legal Ops Gateway
 * PERF-001: Load Testing with k6
 * 
 * Installation: https://k6.io/docs/getting-started/installation/
 * Usage: k6 run scripts/k6_load_tests.js
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const apiLatency = new Trend('api_latency', true);
const tokensGenerated = new Counter('tokens_generated');

// Test configuration
export const options = {
    scenarios: {
        // Smoke test - verify basic functionality
        smoke: {
            executor: 'constant-vus',
            vus: 1,
            duration: '30s',
            tags: { test_type: 'smoke' },
            exec: 'smokeTest',
        },

        // Load test - normal traffic simulation
        load: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '1m', target: 10 },  // Ramp up
                { duration: '3m', target: 10 },  // Stay at 10 VUs
                { duration: '1m', target: 20 },  // Ramp up more
                { duration: '3m', target: 20 },  // Stay at 20 VUs
                { duration: '1m', target: 0 },   // Ramp down
            ],
            tags: { test_type: 'load' },
            exec: 'loadTest',
            startTime: '30s', // Start after smoke test
        },

        // Stress test - find breaking point
        stress: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '2m', target: 50 },
                { duration: '5m', target: 50 },
                { duration: '2m', target: 100 },
                { duration: '5m', target: 100 },
                { duration: '2m', target: 0 },
            ],
            tags: { test_type: 'stress' },
            exec: 'stressTest',
            startTime: '10m', // Start after load test
        },

        // Spike test - sudden traffic surge
        spike: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '10s', target: 100 },  // Fast ramp
                { duration: '1m', target: 100 },   // Hold at peak
                { duration: '10s', target: 0 },    // Fast ramp down
            ],
            tags: { test_type: 'spike' },
            exec: 'spikeTest',
            startTime: '26m', // Start after stress test
        },
    },

    // Performance thresholds
    thresholds: {
        // HTTP response time
        http_req_duration: ['p(95)<500', 'p(99)<1000'],

        // Error rate must be below 1%
        errors: ['rate<0.01'],

        // API-specific latency
        api_latency: ['p(95)<450'],

        // HTTP failures
        http_req_failed: ['rate<0.01'],
    },
};

// Configuration (override via environment variables)
const BASE_URL = __ENV.BASE_URL || 'http://localhost:8000';
const API_KEY = __ENV.API_KEY || 'test-license-key';
const ADMIN_KEY = __ENV.ADMIN_KEY || 'test-admin-key';

// Common headers
const headers = {
    'Content-Type': 'application/json',
    'X-License-Key': API_KEY,
};

const adminHeaders = {
    'Content-Type': 'application/json',
    'X-Admin-Key': ADMIN_KEY,
};

// ============================================================================
// TEST SCENARIOS
// ============================================================================

export function smokeTest() {
    group('Health Check', () => {
        const res = http.get(`${BASE_URL}/health`);

        check(res, {
            'health status 200': (r) => r.status === 200,
            'health response time < 100ms': (r) => r.timings.duration < 100,
        });

        errorRate.add(res.status !== 200);
    });

    group('API Info', () => {
        const res = http.get(`${BASE_URL}/api/v1/providers`);

        check(res, {
            'providers status 200': (r) => r.status === 200,
            'providers has models': (r) => {
                try {
                    const body = JSON.parse(r.body);
                    return body.providers && body.providers.length > 0;
                } catch {
                    return false;
                }
            },
        });

        errorRate.add(res.status !== 200);
        apiLatency.add(res.timings.duration);
    });

    sleep(1);
}

export function loadTest() {
    group('Generate Endpoint', () => {
        const payload = JSON.stringify({
            prompt: 'Hello, this is a load test prompt. Please respond briefly.',
            model: 'llama-3.1-8b-instruct',
            max_tokens: 50,
        });

        const startTime = Date.now();
        const res = http.post(`${BASE_URL}/api/v1/generate`, payload, { headers });
        const duration = Date.now() - startTime;

        check(res, {
            'generate status 200': (r) => r.status === 200,
            'generate has content': (r) => {
                try {
                    const body = JSON.parse(r.body);
                    return body.content && body.content.length > 0;
                } catch {
                    return false;
                }
            },
            'generate response time < 5s': (r) => r.timings.duration < 5000,
        });

        // Track tokens if present
        try {
            const body = JSON.parse(res.body);
            if (body.tokens_used) {
                tokensGenerated.add(body.tokens_used);
            }
        } catch { }

        errorRate.add(res.status !== 200);
        apiLatency.add(duration);
    });

    group('Usage Stats', () => {
        const res = http.get(`${BASE_URL}/api/v1/usage`, { headers });

        check(res, {
            'usage status 200 or 401': (r) => r.status === 200 || r.status === 401,
            'usage response time < 200ms': (r) => r.timings.duration < 200,
        });

        apiLatency.add(res.timings.duration);
    });

    sleep(Math.random() * 2 + 1); // 1-3 seconds
}

export function stressTest() {
    group('High Volume Generate', () => {
        const prompts = [
            'Explain GDPR Article 28 data processing agreements.',
            'What is the PII Shield and how does it protect data?',
            'List the benefits of EU data residency.',
            'Describe multi-tenant architecture.',
            'How does credit-based billing work?',
        ];

        const payload = JSON.stringify({
            prompt: prompts[Math.floor(Math.random() * prompts.length)],
            model: 'mistral-small-3.2-24b-instruct-2506',
            max_tokens: 100,
        });

        const res = http.post(`${BASE_URL}/api/v1/generate`, payload, {
            headers,
            timeout: '30s',
        });

        check(res, {
            'stress generate status 2xx': (r) => r.status >= 200 && r.status < 300,
            'stress generate not rate limited': (r) => r.status !== 429,
        });

        errorRate.add(res.status < 200 || res.status >= 300);
        apiLatency.add(res.timings.duration);
    });

    sleep(Math.random() * 0.5 + 0.5); // 0.5-1 seconds
}

export function spikeTest() {
    group('Spike Load', () => {
        // Simple health check during spike
        const res = http.get(`${BASE_URL}/health`);

        check(res, {
            'spike health status 200': (r) => r.status === 200,
            'spike health time < 500ms': (r) => r.timings.duration < 500,
        });

        errorRate.add(res.status !== 200);
    });

    sleep(0.1); // Fast requests during spike
}

// ============================================================================
// ADMIN ENDPOINTS (run separately with admin credentials)
// ============================================================================

export function adminTest() {
    group('Admin Tenants', () => {
        const res = http.get(`${BASE_URL}/admin/tenants`, { headers: adminHeaders });

        check(res, {
            'admin tenants accessible': (r) => r.status === 200 || r.status === 401,
        });

        apiLatency.add(res.timings.duration);
    });

    group('Admin Analytics', () => {
        const res = http.get(`${BASE_URL}/admin/analytics/overview`, { headers: adminHeaders });

        check(res, {
            'admin analytics accessible': (r) => r.status === 200 || r.status === 401,
        });

        apiLatency.add(res.timings.duration);
    });

    sleep(2);
}

// ============================================================================
// SETUP & TEARDOWN
// ============================================================================

export function setup() {
    console.log(`🚀 Starting load tests against ${BASE_URL}`);

    // Verify server is reachable
    const res = http.get(`${BASE_URL}/health`);
    if (res.status !== 200) {
        throw new Error(`Server not reachable at ${BASE_URL}`);
    }

    return { startTime: Date.now() };
}

export function teardown(data) {
    const duration = (Date.now() - data.startTime) / 1000;
    console.log(`✅ Load tests completed in ${duration.toFixed(2)}s`);
}

// ============================================================================
// QUICK TEST (for development)
// ============================================================================

export function quickTest() {
    // Simple quick test for development
    const res = http.get(`${BASE_URL}/health`);
    check(res, {
        'quick test ok': (r) => r.status === 200,
    });
    sleep(1);
}
