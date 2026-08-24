import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';

export interface ExecutionContext {
  is: (actual: any, expected: any, message?: string) => void;
  not: (actual: any, expected: any, message?: string) => void;
  true: (actual: any, message?: string) => void;
  false: (actual: any, message?: string) => void;
  truthy: (actual: any, message?: string) => void;
  falsy: (actual: any, message?: string) => void;
  deepEqual: (actual: any, expected: any, message?: string) => void;
  notDeepEqual: (actual: any, expected: any, message?: string) => void;
  throwsAsync: (fn: () => Promise<any>, expected?: any, message?: string) => Promise<any>;
  notThrowsAsync: (fn: () => Promise<any>, message?: string) => Promise<any>;
  regex: (contents: string, regex: RegExp, message?: string) => void;
  notRegex: (contents: string, regex: RegExp, message?: string) => void;
  pass: (message?: string) => void;
  fail: (message?: string) => void;
  context: Record<string, any>;
}

export function createExecutionContext(): ExecutionContext {
  return {
    context: {},
    is: (actual, expected, msg) => expect(actual, msg).toBe(expected),
    not: (actual, expected, msg) => expect(actual, msg).not.toBe(expected),
    true: (actual, msg) => expect(actual, msg).toBe(true),
    false: (actual, msg) => expect(actual, msg).toBe(false),
    truthy: (actual, msg) => expect(actual, msg).toBeTruthy(),
    falsy: (actual, msg) => expect(actual, msg).toBeFalsy(),
    deepEqual: (actual, expected, msg) => expect(actual, msg).toEqual(expected),
    notDeepEqual: (actual, expected, msg) => expect(actual, msg).not.toEqual(expected),
    throwsAsync: async (fn, expected, msg) => {
      let rejected = false;
      let error: any;
      try {
        await fn();
      } catch (err) {
        rejected = true;
        error = err;
      }
      expect(rejected, msg || 'Expected function to throw async').toBe(true);
      if (expected && error) {
        if (typeof expected === 'function') {
          expect(error).toBeInstanceOf(expected);
        } else if (expected instanceof RegExp) {
          expect(error.message || String(error)).toMatch(expected);
        }
      }
      return error;
    },
    notThrowsAsync: async (fn, msg) => {
      await expect(fn(), msg).resolves.not.toThrow();
    },
    regex: (contents, regex, msg) => expect(contents, msg).toMatch(regex),
    notRegex: (contents, regex, msg) => expect(contents, msg).not.toMatch(regex),
    pass: () => expect(true).toBe(true),
    fail: (msg) => expect.unreachable(msg || 'Test failed'),
  };
}

type TestFn = (t: ExecutionContext) => void | Promise<void>;

interface TestInterface {
  (title: string, fn: TestFn): void;
  serial: (title: string, fn: TestFn) => void;
  before: (fn: (t: ExecutionContext) => void | Promise<void>) => void;
  after: {
    (fn: (t: ExecutionContext) => void | Promise<void>): void;
    always: (fn: (t: ExecutionContext) => void | Promise<void>) => void;
  };
  beforeEach: (fn: (t: ExecutionContext) => void | Promise<void>) => void;
  afterEach: {
    (fn: (t: ExecutionContext) => void | Promise<void>): void;
    always: (fn: (t: ExecutionContext) => void | Promise<void>) => void;
  };
  skip: (title: string, fn: TestFn) => void;
  only: (title: string, fn: TestFn) => void;
}

const sharedContext = createExecutionContext();

export const test: TestInterface = Object.assign(
  (title: string, fn: TestFn) => {
    it(title, async () => {
      const t = createExecutionContext();
      t.context = sharedContext.context;
      await fn(t);
    });
  },
  {
    serial: (title: string, fn: TestFn) => {
      it(title, async () => {
        const t = createExecutionContext();
        t.context = sharedContext.context;
        await fn(t);
      });
    },
    before: (fn: (t: ExecutionContext) => void | Promise<void>) => {
      beforeAll(async () => {
        await fn(sharedContext);
      });
    },
    after: Object.assign(
      (fn: (t: ExecutionContext) => void | Promise<void>) => {
        afterAll(async () => {
          await fn(sharedContext);
        });
      },
      {
        always: (fn: (t: ExecutionContext) => void | Promise<void>) => {
          afterAll(async () => {
            await fn(sharedContext);
          });
        },
      }
    ),
    beforeEach: (fn: (t: ExecutionContext) => void | Promise<void>) => {
      beforeEach(async () => {
        await fn(sharedContext);
      });
    },
    afterEach: Object.assign(
      (fn: (t: ExecutionContext) => void | Promise<void>) => {
        afterEach(async () => {
          await fn(sharedContext);
        });
      },
      {
        always: (fn: (t: ExecutionContext) => void | Promise<void>) => {
          afterEach(async () => {
            await fn(sharedContext);
          });
        },
      }
    ),
    skip: (title: string, fn: TestFn) => {
      it.skip(title, async () => {
        const t = createExecutionContext();
        await fn(t);
      });
    },
    only: (title: string, fn: TestFn) => {
      it.only(title, async () => {
        const t = createExecutionContext();
        await fn(t);
      });
    },
  }
);

export default test;
