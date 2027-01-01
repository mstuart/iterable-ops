/**
Lazily transform each item in an iterable.

@param iterable - The input iterable.
@param function_ - The mapping function.
@returns A generator yielding transformed items.

@example
```
import {map} from 'iterable-ops';

[...map([1, 2, 3], x => x * 2)];
//=> [2, 4, 6]
```
*/
export function map<T, U>(
  iterable: Iterable<T>,
  function_: (item: T) => U
): Generator<U>;

/**
Lazily filter items in an iterable.

@param iterable - The input iterable.
@param shouldInclude - A predicate function whose truthy results include items.
@returns A generator yielding items that pass the predicate.

@example
```
import {filter} from 'iterable-ops';

[...filter([1, 2, 3, 4], x => x % 2 === 0)];
//=> [2, 4]
```
*/
export function filter<T, S extends T>(
  iterable: Iterable<T>,
  shouldInclude: (item: T) => item is S
): Generator<S>;
export function filter<T>(
  iterable: Iterable<T>,
  shouldInclude: (item: T) => unknown
): Generator<T>;

/**
Lazily take the first `count` items from an iterable.

@param iterable - The input iterable.
@param count - The number of items to take. NaN throws RangeError when iteration begins.
@returns A generator yielding at most `count` items.

@example
```
import {take} from 'iterable-ops';

[...take([1, 2, 3, 4, 5], 3)];
//=> [1, 2, 3]
```
*/
export function take<T>(iterable: Iterable<T>, count: number): Generator<T>;

/**
Lazily skip the first `count` items from an iterable.

@param iterable - The input iterable.
@param count - The number of items to skip. NaN throws RangeError when iteration begins.
@returns A generator yielding items after skipping `count`.

@example
```
import {drop} from 'iterable-ops';

[...drop([1, 2, 3, 4, 5], 2)];
//=> [3, 4, 5]
```
*/
export function drop<T>(iterable: Iterable<T>, count: number): Generator<T>;

/**
Lazily group items into arrays of `size`.

@param iterable - The input iterable.
@param size - A positive integer. Invalid sizes throw RangeError when iteration begins.
@returns A generator yielding arrays of items.

@example
```
import {chunk} from 'iterable-ops';

[...chunk([1, 2, 3, 4, 5], 2)];
//=> [[1, 2], [3, 4], [5]]
```
*/
export function chunk<T>(iterable: Iterable<T>, size: number): Generator<T[]>;

/**
Lazily zip multiple iterables together, stopping at the shortest.

@param iterables - The input iterables.
@returns A generator yielding arrays of parallel items.

@example
```
import {zip} from 'iterable-ops';

[...zip([1, 2], ['a', 'b'])];
//=> [[1, 'a'], [2, 'b']]
```
*/
export function zip<T extends Iterable<unknown>[]>(
  ...iterables: T
): Generator<{ [K in keyof T]: T[K] extends Iterable<infer V> ? V : never }>;

/**
Lazily flatten nested iterables up to the specified depth.

@param iterable - The input iterable.
@param depth - The depth to flatten. Default: `1`.
@returns A generator yielding flattened items.

@example
```
import {flatten} from 'iterable-ops';

[...flatten([[1, 2], [3, [4]]])];
//=> [1, 2, 3, [4]]
```
*/
export function flatten<T>(iterable: Iterable<T>, depth: 0): Generator<T>;
export function flatten<T>(
  iterable: Iterable<T>,
  depth?: 1
): Generator<T extends string ? T : T extends Iterable<infer U> ? U : T>;
export function flatten(iterable: Iterable<unknown>, depth?: number): Generator;

/**
Lazily yield the original item from each first occurrence using Set equality.

@param iterable - The input iterable.
@returns A generator yielding unique items.

@example
```
import {unique} from 'iterable-ops';

[...unique([1, 2, 2, 3, 3, 3])];
//=> [1, 2, 3]
```
*/
export function unique<T>(iterable: Iterable<T>): Generator<T>;

/**
Lazily transform each item in an iterable or async iterable.

@param iterable - The input iterable or async iterable.
@param function_ - The mapping function.
@returns An async generator yielding transformed items.

@example
```
import {mapAsync} from 'iterable-ops';

async function* gen() { yield 1; yield 2; }
for await (const item of mapAsync(gen(), x => x * 2)) {
	console.log(item);
}
```
*/
export function mapAsync<T, U>(
  iterable: AsyncIterable<T>,
  function_: (item: T) => U
): AsyncGenerator<Awaited<U>>;
export function mapAsync<T, U>(
  iterable: Iterable<T>,
  function_: (item: Awaited<T>) => U
): AsyncGenerator<Awaited<U>>;
export function mapAsync<T, S, U>(
  iterable: AsyncIterable<T> | Iterable<S>,
  function_: (item: T | Awaited<S>) => U
): AsyncGenerator<Awaited<U>>;

/**
Lazily filter items in an iterable or async iterable.

@param iterable - The input iterable or async iterable.
@param function_ - A predicate function whose awaited truthy results include items.
@returns An async generator yielding items that pass the predicate.

@example
```
import {filterAsync} from 'iterable-ops';

async function* gen() { yield 1; yield 2; yield 3; }
for await (const item of filterAsync(gen(), x => x > 1)) {
	console.log(item);
}
```
*/
export function filterAsync<T, S extends T>(
  iterable: AsyncIterable<T>,
  function_: (item: T) => item is S
): AsyncGenerator<S>;
export function filterAsync<T, S extends Awaited<T>>(
  iterable: Iterable<T>,
  function_: (item: Awaited<T>) => item is S
): AsyncGenerator<S>;
export function filterAsync<T>(
  iterable: AsyncIterable<T>,
  function_: (item: T) => unknown
): AsyncGenerator<T>;
export function filterAsync<T>(
  iterable: Iterable<T>,
  function_: (item: Awaited<T>) => unknown
): AsyncGenerator<Awaited<T>>;
export function filterAsync<T, U, S extends T | Awaited<U>>(
  iterable: AsyncIterable<T> | Iterable<U>,
  function_: (item: T | Awaited<U>) => item is S
): AsyncGenerator<Awaited<S>>;
export function filterAsync<T, U>(
  iterable: AsyncIterable<T> | Iterable<U>,
  function_: (item: T | Awaited<U>) => unknown
): AsyncGenerator<Awaited<T> | Awaited<U>>;
