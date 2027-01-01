export function* map(iterable, function_) {
  for (const item of iterable) {
    yield function_(item);
  }
}

export function* filter(iterable, function_) {
  for (const item of iterable) {
    if (function_(item)) {
      yield item;
    }
  }
}

export function* take(iterable, count) {
  if (Number.isNaN(count)) {
    throw new RangeError("Expected count to be a number other than NaN");
  }

  if (count <= 0) {
    return;
  }

  let index = 0;
  for (const item of iterable) {
    yield item;
    index += 1;
    // Stop as soon as we have enough, without pulling another element from
    // the source — important for lazy, infinite, or side-effectful iterables.
    if (index >= count) {
      return;
    }
  }
}

export function* drop(iterable, count) {
  if (Number.isNaN(count)) {
    throw new RangeError("Expected count to be a number other than NaN");
  }

  let index = 0;
  for (const item of iterable) {
    if (index >= count) {
      yield item;
    }

    index += 1;
  }
}

export function* chunk(iterable, size) {
  if (!Number.isInteger(size) || size <= 0) {
    throw new RangeError("Expected size to be a positive integer");
  }

  let current = [];
  for (const item of iterable) {
    current.push(item);
    if (current.length === size) {
      yield current;
      current = [];
    }
  }

  if (current.length > 0) {
    yield current;
  }
}

function assertIteratorResult(result, method) {
  if (
    result === null ||
    (typeof result !== "object" && typeof result !== "function")
  ) {
    throw new TypeError(`Iterator ${method}() must return an object`);
  }
}

// Close every iterator that has not finished on its own, then surface the
// first error a `.return()` raised — unless the zip body itself already threw,
// in which case that original error must win. Kept out of zip's `finally`
// block on purpose: rethrowing directly inside `finally` triggers
// noUnsafeFinally, and the propagation here is intentional and tested.
function closeUnfinishedIterators(iterators, done, iterationFailed) {
  let cleanupError;
  let hasCleanupError = false;
  for (const [index, { iterator }] of iterators.entries()) {
    if (done[index]) {
      continue;
    }
    try {
      const close = iterator.return;
      if (close !== undefined && close !== null) {
        assertIteratorResult(Reflect.apply(close, iterator, []), "return");
      }
    } catch (error) {
      if (!hasCleanupError) {
        cleanupError = error;
        hasCleanupError = true;
      }
    }
  }
  if (hasCleanupError && !iterationFailed) {
    throw cleanupError;
  }
}

export function* zip(...iterables) {
  const iterators = [];
  const done = [];
  let iterationFailed = false;
  try {
    for (const iterable of iterables) {
      const iterator = iterable[Symbol.iterator]();
      iterators.push({ iterator });
      done.push(false);
    }
    for (const entry of iterators) {
      entry.next = entry.iterator.next;
    }

    if (iterators.length === 0) {
      return;
    }

    while (true) {
      const results = [];
      for (const [index, { iterator, next }] of iterators.entries()) {
        const result = Reflect.apply(next, iterator, []);
        assertIteratorResult(result, "next");
        // Read done once and stop without pulling later inputs.
        done[index] = Boolean(result.done);
        if (done[index]) {
          return;
        }
        results.push(result.value);
      }

      yield results;
    }
  } catch (error) {
    iterationFailed = true;
    throw error;
  } finally {
    closeUnfinishedIterators(iterators, done, iterationFailed);
  }
}

export function* flatten(iterable, depth = 1) {
  for (const item of iterable) {
    const iterate =
      depth > 0 && typeof item !== "string"
        ? item?.[Symbol.iterator]
        : undefined;
    if (typeof iterate === "function") {
      yield* flatten(
        { [Symbol.iterator]: () => Reflect.apply(iterate, item, []) },
        depth - 1
      );
    } else {
      yield item;
    }
  }
}

export function* unique(iterable) {
  const seen = new Set();
  for (const item of iterable) {
    if (seen.has(item)) {
      continue;
    }

    seen.add(item);
    yield item;
  }
}

export async function* mapAsync(iterable, function_) {
  for await (const item of iterable) {
    yield function_(item);
  }
}

export async function* filterAsync(iterable, function_) {
  for await (const item of iterable) {
    if (await function_(item)) {
      yield item;
    }
  }
}
