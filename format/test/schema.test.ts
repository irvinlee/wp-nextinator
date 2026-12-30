import { expect, test } from 'vitest';
import schema from '../schema/v1.json' with { type: 'json' };

type Schema = { description?: string; required?: string[]; properties?: Record<string, Schema>; items?: Schema };

function* objects(name: string, schema: Schema): Generator<[string, Schema]> {
  if (schema.properties) yield [name, schema];
  for (const [key, property] of Object.entries(schema.properties ?? {})) yield* objects(`${name}.${key}`, property);
  if (schema.items) yield* objects(`${name}[]`, schema.items);
}

const OBJECTS = Object.entries(schema.$defs as Record<string, Schema>).flatMap(([name, definition]) => [
  ...objects(name, definition),
]);

test.each(OBJECTS)('%s describes every field, and marks it as required', (_name, { properties = {}, required }) => {
  expect(Object.keys(properties).filter((field) => !properties[field]?.description)).toEqual([]);
  expect(required).toEqual(Object.keys(properties));
});
