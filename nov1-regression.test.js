import test from "ava";
import { zip } from "./index.js";

test("stops before reading later iterators once a shortest input ends", (t) => {
  let reads = 0;
  let closes = 0;
  const later = {
    [Symbol.iterator]() {
      return {
        next() {
          reads += 1;
          throw new Error("unneeded read");
        },
        return() {
          closes += 1;
          return { done: true };
        },
      };
    },
  };
  t.deepEqual([...zip([], later)], []);
  t.is(reads, 0);
  t.is(closes, 1);
});

test("zip reuses each iterator's next method with its receiver", (t) => {
  let lookups = 0;
  const iterator = {
    index: 0,
    get next() {
      lookups += 1;
      return function () {
        this.index += 1;
        return { done: this.index > 2, value: this.index };
      };
    },
  };
  const source = { [Symbol.iterator]: () => iterator };

  t.deepEqual(
    [...zip(source, ["a", "b"])],
    [
      [1, "a"],
      [2, "b"],
    ]
  );
  t.is(lookups, 1);
});

test("zip closes an acquired iterator when its next getter throws", (t) => {
  const failure = new Error("cannot read next");
  let closes = 0;
  const iterator = {
    get next() {
      throw failure;
    },
    return() {
      closes += 1;
      return { done: true };
    },
  };
  const source = { [Symbol.iterator]: () => iterator };

  t.is(
    t.throws(() => zip(source).next()),
    failure
  );
  t.is(closes, 1);
});
