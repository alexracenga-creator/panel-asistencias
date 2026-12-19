import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

const BASE = __ENV.K6_BASE_URL || 'https://asistencia-acceso.asisteciastecnicas.workers.dev';
const TOKEN = __ENV.K6_API_TOKEN || '';
const MAX_VUS = Number(__ENV.K6_MAX_VUS || 5);
const RAMP = __ENV.K6_RAMP || '30s';
const HOLD = __ENV.K6_HOLD || '30s';

const serverErrors = new Counter('server_errors');
const authErrors = new Counter('auth_errors');

export const options = {
  stages: [
    { duration: RAMP, target: MAX_VUS },
    { duration: HOLD, target: MAX_VUS },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<2000', 'p(99)<5000'],
    server_errors: ['count<10'],
  },
};

const paths = [
  '/api/resources',
  '/api/locations/drivers/manager',
  '/api/assistances/mine',
  '/api/assistance-locations',
  '/api/sedes',
  '/api/historial',
];

export default function () {
  if (!TOKEN) {
    throw new Error('Falta K6_API_TOKEN. No se enviaron solicitudes.');
  }

  const path = paths[Math.floor(Math.random() * paths.length)];

  const response = http.get(`${BASE}${path}`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    },
    tags: { endpoint: path },
    timeout: '15s',
  });

  if (response.status >= 500 || response.status === 0) {
    serverErrors.add(1);
  }

  if (response.status === 401 || response.status === 403) {
    authErrors.add(1);
  }

  check(response, {
    'respuesta HTTP satisfactoria': (r) => r.status >= 200 && r.status < 300,
    'sin error de servidor': (r) => r.status < 500 && r.status !== 0,
  });

  sleep(2);
}
