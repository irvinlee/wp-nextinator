import { Ajv2020, type ErrorObject, type ValidateFunction } from 'ajv/dist/2020.js';
import schema from '../schema/v1.json' with { type: 'json' };

export type Definition = keyof typeof schema.$defs;

/** `field` is a JSON pointer, such as `/items/0/label`. */
export type ItemLink = { field: string; kind: string; id: number };
export type FileLink = { field: string; path: string };

export type Validation = { errors: { field: string; message: string }[]; items: ItemLink[]; files: FileLink[] };

/** Checks one file's contents, and collects what the schema marks as links to other files. */
export function createValidator(): (definition: Definition, data: unknown) => Validation {
  let items: ItemLink[] = [];
  let files: FileLink[] = [];

  const ajv = new Ajv2020({ allErrors: true, allowUnionTypes: true, verbose: true });
  ajv.addKeyword({
    keyword: 'refersTo',
    type: 'integer',
    schemaType: 'string',
    errors: false,
    validate: (kind: string, id: number, _schema: unknown, at?: { instancePath: string }) => {
      items.push({ field: at?.instancePath ?? '', kind, id });
      return true;
    },
  });
  ajv.addKeyword({
    keyword: 'refersToItem',
    type: 'object',
    schemaType: 'boolean',
    errors: false,
    validate: (
      _marked: boolean,
      { kind, id }: Record<string, unknown>,
      _schema: unknown,
      at?: { instancePath: string },
    ) => {
      if (typeof kind === 'string' && typeof id === 'number') items.push({ field: at?.instancePath ?? '', kind, id });
      return true;
    },
  });
  ajv.addKeyword({
    keyword: 'packageFile',
    type: 'string',
    schemaType: 'boolean',
    errors: false,
    validate: (_marked: boolean, path: string, _schema: unknown, at?: { instancePath: string }) => {
      files.push({ field: at?.instancePath ?? '', path });
      return true;
    },
  });
  ajv.addFormat('date-time', isUtcTime);
  ajv.addSchema(schema);

  return (definition, data) => {
    items = [];
    files = [];
    const validate = ajv.getSchema(`${schema.$id}#/$defs/${definition}`) as ValidateFunction;
    validate(data);
    return { errors: (validate.errors ?? []).map(describeError), items, files };
  };
}

function describeError({ keyword, instancePath, params, message, data, parentSchema }: ErrorObject): {
  field: string;
  message: string;
} {
  const inside = (name: string) => `${instancePath}/${name.replaceAll('~', '~0').replaceAll('/', '~1')}`;
  switch (keyword) {
    case 'required':
      return { field: inside(params.missingProperty), message: 'is missing' };
    case 'additionalProperties':
      return { field: inside(params.additionalProperty), message: "isn't part of the format" };
    case 'unevaluatedProperties':
      return { field: inside(params.unevaluatedProperty), message: "isn't part of the format" };
    case 'type':
      return { field: instancePath, message: `must be ${[params.type].flat().join(' or ')}, but is ${show(data)}` };
    case 'enum':
      return {
        field: instancePath,
        message: `must be one of ${params.allowedValues.join(', ')}, but is ${show(data)}`,
      };
    case 'const':
      return { field: instancePath, message: `must be ${show(params.allowedValue)}, but is ${show(data)}` };
    case 'pattern':
    case 'format':
      return { field: instancePath, message: `can't be ${show(data)}. Expected: ${parentSchema?.description}` };
    default:
      return { field: instancePath, message: `${message}, but is ${show(data)}` };
  }
}

/** Accepts only real dates, in the one form that the format uses. */
function isUtcTime(text: string): boolean {
  const time = new Date(text);
  return !Number.isNaN(time.getTime()) && time.toISOString().replace('.000Z', 'Z') === text;
}

function show(value: unknown): string {
  if (Array.isArray(value)) return 'a list';
  if (typeof value === 'object' && value !== null) return 'an object';
  const text = JSON.stringify(value);
  return text.length > 80 ? `${text.slice(0, 80)}…` : text;
}
