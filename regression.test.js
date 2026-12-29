import test from "ava";
import { chunk, zip } from "./index.js";

test("zip with no inputs terminates without producing tuples", (t) => {
  const iterator = zip();
  t.deepEqual(iterator.next(), { done: true, value: undefined });
});

test("zip closes acquired iterators when a later iterator cannot be acquired", (t) => {
  const failure = new Error("acquisition failed");
  let closed = 0;
  const first = {
    [Symbol.iterator]() {
      return {
        next() {
          return { done: false, value: 1 };
        },
        return() {
          closed += 1;
          return { done: true };
        },
      };
    },
  };
  const second = {
    [Symbol.iterator]() {
      throw failure;
    },
  };
  t.is(
    t.throws(() => zip(first, second).next()),
    failure
  );
  t.is(closed, 1);
});

test("zip acquisition failure is preserved even if cleanup throws", (t) => {
  const failure = new Error("acquisition failed");
  const first = {
    [Symbol.iterator]() {
      return {
        next() {
          return { done: false, value: 1 };
        },
        return() {
          throw new Error("cleanup failed");
        },
      };
    },
  };
  const second = {
    [Symbol.iterator]() {
      throw failure;
    },
  };
  t.is(
    t.throws(() => zip(first, second).next()),
    failure
  );
});

test("chunk rejects invalid sizes before pulling source data", (t) => {
  let pulled = false;
  const source = {
    [Symbol.iterator]() {
      pulled = true;
      return [1, 2][Symbol.iterator]();
    },
  };
  for (const size of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    t.throws(() => chunk(source, size).next(), { instanceOf: RangeError });
  }
  t.false(pulled);
});

test("zip rejects a primitive iterator result and closes the other source", (t) => {
  let closed = false;
  function* first() {
    try {
      yield 1;
    } finally {
      closed = true;
    }
  }
  const invalid = {
    [Symbol.iterator]() {
      return { next: () => 42 };
    },
  };
  t.throws(() => zip(first(), invalid).next(), {
    instanceOf: TypeError,
    message: "Iterator next() must return an object",
  });
  t.true(closed);
});

test("zip rejects a primitive close result and still closes the remaining source", (t) => {
  let closed = false;
  const invalid = {
    [Symbol.iterator]() {
      return {
        next: () => ({ done: false, value: 1 }),
        return: () => 42,
      };
    },
  };
  function* remaining() {
    try {
      yield 2;
    } finally {
      closed = true;
    }
  }

  const iterator = zip(invalid, remaining(), [3]);
  t.deepEqual(iterator.next(), { done: false, value: [1, 2, 3] });
  t.throws(() => iterator.next(), {
    instanceOf: TypeError,
    message: "Iterator return() must return an object",
  });
  t.true(closed);
});
