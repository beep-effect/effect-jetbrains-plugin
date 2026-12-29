// @effect-diagnostics *:off
// @effect-diagnostics missedPipeableOpportunity:warning
// Published in 0.80.0: duals whose pipeable overload is generic over the container are recognized.
import * as A from "effect/Array"
import * as O from "effect/Option"

declare const maybeCount: O.Option<number>
declare const nonEmpty: A.NonEmptyReadonlyArray<number>
const pair = (n: number): ReadonlyArray<number> => [n, n + 1]

export const flattened = A.flatMap(O.toArray(maybeCount), pair)

// Not reported: in a pipe the literal is inferred as number[] and the result stops being non-empty.
export const literal = A.map(A.appendAll(nonEmpty, [0]), (n) => n + 1)
export const head = A.headNonEmpty(literal)
