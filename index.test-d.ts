import { expectError, expectType } from "tsd";
import {
  chunk,
  drop,
  filter,
  filterAsync,
  flatten,
  map,
  mapAsync,
  take,
  unique,
  zip,
} from "./index.js";

expectType<Generator<number>>(map([1, 2, 3], (x) => x * 2));
expectType<Generator<string>>(map([1, 2, 3], String));
expectType<Generator<number>>(filter([1, 2, 3], (x) => x > 1));
expectType<Generator<number>>(filter([0, 1, 2], (x) => x));
const mixedValues: (number | undefined)[] = [1, undefined, 2];
expectType<Generator<number>>(
  filter(mixedValues, (value): value is number => value !== undefined)
);
expectType<Generator<number>>(take([1, 2, 3], 2));
expectType<Generator<number>>(drop([1, 2, 3], 1));
expectType<Generator<number[]>>(chunk([1, 2, 3], 2));
expectType<Generator<[number, string]>>(zip([1, 2], ["a", "b"]));
expectType<Generator<number>>(
  flatten([
    [1, 2],
    [3, 4],
  ])
);
expectType<Generator<number[]>>(flatten([[1], [2]], 0));
expectType<Generator<number>>(flatten([new Set([1, 2])], 1));
declare const nestedOrScalar: Iterable<number[] | "hello" | null>;
expectType<Generator<number | "hello" | null>>(flatten(nestedOrScalar));
expectType<Generator<number | number[]>>(flatten([[1, [2]], [3]]));
expectType<Generator<number>>(unique([1, 2, 2, 3]));

async function* generate(): AsyncGenerator<number> {
  await Promise.resolve();
  yield 1;
  yield 2;
}

expectType<AsyncGenerator<number>>(mapAsync(generate(), (x) => x * 2));
expectType<AsyncGenerator<number>>(filterAsync(generate(), (x) => x > 1));

expectError(map(123, (x) => x));
expectError(filter(123, (x) => x));

// Async generators await mapped promises before yielding values.
expectType<AsyncGenerator<number>>(
  mapAsync(generate(), async (value) => value + 1)
);

expectType<Generator<[]>>(zip());
expectType<Generator<[number, string, boolean]>>(
  zip([1], ["a"], new Set([true]))
);
expectType<AsyncGenerator<number>>(mapAsync([1, 2], (item) => item * 2));
declare const maybeAsync: AsyncIterable<string> | Iterable<Promise<number>>;
expectType<AsyncGenerator<string>>(
  mapAsync(maybeAsync, (item) => {
    expectType<string | number>(item);
    return String(item);
  })
);
expectType<AsyncGenerator<number>>(
  mapAsync([Promise.resolve(1)], (item) => {
    expectType<number>(item);
    return item * 2;
  })
);
expectType<AsyncGenerator<number>>(filterAsync([1, 2], (item) => item > 1));
expectType<AsyncGenerator<number>>(
  filterAsync([0, 1, 2], async (item) => item)
);
expectType<AsyncGenerator<number>>(
  filterAsync(generate(), (item) => (item > 1 ? "keep" : ""))
);
const predicateResult: PromiseLike<boolean> = Promise.resolve(true);
const mixed: (string | number)[] = [1, "two"];
const isString = (item: string | number): item is string =>
  typeof item === "string";
expectType<AsyncGenerator<string>>(filterAsync(mixed, isString));
expectType<AsyncGenerator<string>>(
  filterAsync(
    mixed.map((item) => Promise.resolve(item)),
    isString
  )
);
async function* mixedAsync() {
  yield* mixed;
}
expectType<AsyncGenerator<string>>(filterAsync(mixedAsync(), isString));
expectType<AsyncGenerator<number>>(
  filterAsync(generate(), () => predicateResult)
);
expectType<AsyncGenerator<string | number>>(
  filterAsync(maybeAsync, (item) => {
    expectType<string | number>(item);
    return Promise.resolve(Boolean(item));
  })
);
expectType<AsyncGenerator<string>>(filterAsync(maybeAsync, isString));
