import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { requireAuth, requireRole } from "../src/middleware/auth.js";
import { USER_ROLES } from "../src/config/constants.js";

describe("Authentication & RBAC Middleware", () => {
  test("requireAuth rejects request with no authorization or cookie with 401", async () => {
    let statusCode = null;
    let jsonResponse = null;

    const req = {
      headers: {},
      cookies: {},
    };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(data) {
        jsonResponse = data;
        return this;
      },
    };
    let nextCalled = false;
    const next = () => {
      nextCalled = true;
    };

    await requireAuth(req, res, next);

    assert.equal(nextCalled, false);
    assert.equal(statusCode, 401);
    assert.ok(jsonResponse.error.includes("Unauthorized"));
  });

  test("requireAuth accepts Master session secret Bearer token and sets Owner user", async () => {
    const sessionSecret = process.env.SESSION_SECRET || "hotel_admin_secret_key";
    const req = {
      headers: {
        authorization: `Bearer ${sessionSecret}`,
      },
      cookies: {},
    };
    const res = {};
    let nextCalled = false;
    const next = () => {
      nextCalled = true;
    };

    await requireAuth(req, res, next);

    assert.equal(nextCalled, true);
    assert.ok(req.user);
    assert.equal(req.user.role, USER_ROLES.OWNER);
  });

  test("requireRole allows user with matching role", () => {
    const middleware = requireRole(USER_ROLES.OWNER, USER_ROLES.MANAGER);

    const req = {
      user: { role: USER_ROLES.OWNER },
    };
    let nextCalled = false;
    const res = {};
    const next = () => {
      nextCalled = true;
    };

    middleware(req, res, next);
    assert.equal(nextCalled, true);
  });

  test("requireRole blocks user with unauthorized role with 403 Forbidden", () => {
    const middleware = requireRole(USER_ROLES.OWNER);

    let statusCode = null;
    let jsonResponse = null;
    const req = {
      user: { role: USER_ROLES.HOUSEKEEPING },
    };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(data) {
        jsonResponse = data;
        return this;
      },
    };
    let nextCalled = false;
    const next = () => {
      nextCalled = true;
    };

    middleware(req, res, next);

    assert.equal(nextCalled, false);
    assert.equal(statusCode, 403);
    assert.ok(jsonResponse.error.includes("Forbidden"));
    assert.ok(jsonResponse.error.includes("housekeeping"));
  });
});
