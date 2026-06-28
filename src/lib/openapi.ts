import { z, type ZodType } from 'zod';
import { LoginSchema } from '../modules/auth/auth.controller.js';
import {
  ListQuery as AssetListQuery,
  CreateBody as AssetCreate,
  PatchBody as AssetPatch,
} from '../modules/assets/assets.controller.js';
import { OnboardBody } from '../modules/tenants/tenants.controller.js';
import { CreateBody as UserCreate } from '../modules/users/users.controller.js';

// zod -> OpenAPI 3.0 schema object. Strips the JSON-Schema-only `$schema` key
// (Swagger UI tolerates it, but OpenAPI schema objects shouldn't carry it).
function j(schema: ZodType): Record<string, unknown> {
  const out = z.toJSONSchema(schema, { target: 'openapi-3.0' }) as Record<string, unknown>;
  delete out.$schema;
  return out;
}

// A zod object -> OpenAPI `parameters` (in: query). Used for list filters.
function queryParams(schema: ZodType): Record<string, unknown>[] {
  const s = j(schema);
  const props = (s.properties ?? {}) as Record<string, Record<string, unknown>>;
  const required = (s.required ?? []) as string[];
  return Object.entries(props).map(([name, propSchema]) => ({
    name,
    in: 'query',
    // A param with a default is optional to the client, even if zod marks it required.
    required: required.includes(name) && propSchema.default === undefined,
    schema: propSchema,
  }));
}

const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'string' },
};

// Request body helper.
const body = (schema: ZodType) => ({
  required: true,
  content: { 'application/json': { schema: j(schema) } },
});

// Shared responses — every handler wraps payloads in { success, data }.
const ok = { description: 'Success' };
const created = { description: 'Created' };
const noContent = { description: 'No content' };
const errs = {
  '400': { description: 'Validation error' },
  '401': { description: 'Unauthorized' },
  '404': { description: 'Not found' },
};

export const openapiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Asset Service API',
    version: '1.0.0',
    description:
      'Multi-tenant asset service. All payloads are wrapped in `{ success, data }`. ' +
      'Tenant scope is derived from the JWT — there is no tenant id in any path.',
  },
  servers: [{ url: '/' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      platformAdminToken: {
        type: 'apiKey',
        in: 'header',
        name: 'x-platform-admin-token',
        description: 'Platform-admin secret. Mints single-use tenant invites.',
      },
    },
  },
  paths: {
    '/health': {
      get: { tags: ['health'], summary: 'Liveness', responses: { '200': ok } },
    },
    '/health/ready': {
      get: {
        tags: ['health'],
        summary: 'Readiness (checks Postgres, Mongo, Redis)',
        responses: { '200': ok, '503': { description: 'Degraded' } },
      },
    },
    '/auth/login': {
      post: {
        tags: ['auth'],
        summary: 'Log in, returns a tenant-scoped JWT',
        requestBody: body(LoginSchema),
        responses: { '200': ok, '400': errs['400'], '401': errs['401'] },
      },
    },
    '/assets': {
      get: {
        tags: ['assets'],
        summary: 'List assets (tenant-scoped, filterable, paginated)',
        security: [{ bearerAuth: [] }],
        parameters: queryParams(AssetListQuery),
        responses: { '200': ok, '401': errs['401'] },
      },
      post: {
        tags: ['assets'],
        summary: 'Create an asset (extra fields are stored as-is)',
        security: [{ bearerAuth: [] }],
        requestBody: body(AssetCreate),
        responses: { '201': created, '400': errs['400'], '401': errs['401'] },
      },
    },
    '/assets/{id}': {
      get: {
        tags: ['assets'],
        summary: 'Get one asset',
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        responses: { '200': ok, '401': errs['401'], '404': errs['404'] },
      },
      patch: {
        tags: ['assets'],
        summary: 'Update an asset',
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        requestBody: body(AssetPatch),
        responses: { '200': ok, '400': errs['400'], '401': errs['401'], '404': errs['404'] },
      },
      delete: {
        tags: ['assets'],
        summary: 'Delete an asset',
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        responses: { '204': noContent, '401': errs['401'], '404': errs['404'] },
      },
    },
    '/invites': {
      post: {
        tags: ['onboarding'],
        summary: 'Mint a single-use tenant invite (platform-admin only)',
        security: [{ platformAdminToken: [] }],
        responses: { '201': created, '401': errs['401'] },
      },
    },
    '/tenants': {
      post: {
        tags: ['onboarding'],
        summary: 'Redeem an invite: create a tenant + its first admin user',
        requestBody: body(OnboardBody),
        responses: { '201': created, '400': errs['400'], '401': errs['401'] },
      },
    },
    '/users': {
      get: {
        tags: ['users'],
        summary: 'List users in the caller’s tenant',
        security: [{ bearerAuth: [] }],
        responses: { '200': ok, '401': errs['401'] },
      },
      post: {
        tags: ['users'],
        summary: 'Create a user in the caller’s tenant',
        security: [{ bearerAuth: [] }],
        requestBody: body(UserCreate),
        responses: { '201': created, '400': errs['400'], '401': errs['401'] },
      },
    },
    '/reports/asset-summary': {
      get: {
        tags: ['reports'],
        summary: 'Cross-store asset summary (cached in Redis)',
        security: [{ bearerAuth: [] }],
        responses: { '200': ok, '401': errs['401'] },
      },
    },
  },
} as const;
