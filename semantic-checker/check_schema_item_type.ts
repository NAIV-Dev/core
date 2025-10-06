import { AST_Schema } from "../td-parser/parse_schema";
import { AST_SchemaItem } from "../td-parser/parse_schema_item";
import { AST_SchemaItemType } from "../td-parser/parse_schema_item_type";
import { AST_Result } from "../td-parser/parser";
import { check_schema_item, NVSchemaItem } from "./check_schema_item";
import { NVResult } from "./checker";

export interface NVSchemaItemType {
  type: 'native' | 'enum' | 'table' | 'schema' | 'inline-schema'
  type_native?: string
  subtype_native?: string
  required: boolean
  array_dimension: number
  type_inline_schema?: NVSchemaItem[]
}

export function check_schema_item_type_normal(schema_item_type: AST_SchemaItemType, schema_item: AST_SchemaItem, schema_items: NVSchemaItem[], ast_items: AST_SchemaItem[], ast_result: AST_Result, result: NVResult): NVSchemaItemType {
  switch (schema_item_type.type_native) {
    case 'enum':
      const enum_name = schema_item_type.subtype_native;
      if (!enum_name) {
        throw new Error(`file '${schema_item_type._source.filename}' line ${schema_item_type._source.type.line} col ${schema_item_type._source.type.col}: enum name on schema item key "${schema_item.key}" is not defined`);
      }
      const actual_enum = result.list_enum.find(e => e.name == enum_name);
      if (!actual_enum) {
        throw new Error(`file '${schema_item_type._source.filename}' line ${schema_item_type._source.type.line} col ${schema_item_type._source.type.col}: enum '${enum_name}' on schema item key "${schema_item.key}" is not defined`);
      }
      return {
        type: 'enum',
        type_native: 'enum',
        subtype_native: enum_name,
        required: schema_item_type.required ?? false,
        array_dimension: schema_item_type.array_dimension ?? 0
      };
    case 'table':
      const table_name = schema_item_type.subtype_native;
      if (!table_name) {
        throw new Error(`file '${schema_item_type._source.filename}' line ${schema_item_type._source.type.line} col ${schema_item_type._source.type.col}: table name on schema item key "${schema_item.key}" is not defined`);
      }
      const actual_table = result.list_table.find(e => e.name == table_name);
      if (!actual_table) {
        throw new Error(`file '${schema_item_type._source.filename}' line ${schema_item_type._source.type.line} col ${schema_item_type._source.type.col}: table '${table_name}' on schema item key "${schema_item.key}" is not defined`);
      }
      return {
        type: 'table',
        type_native: 'table',
        subtype_native: schema_item_type.subtype_native,
        required: schema_item_type.required ?? false,
        array_dimension: schema_item_type.array_dimension ?? 0
      };
    case 'schema':
      const schema_name = schema_item_type.subtype_native;
      if (!schema_name) {
        throw new Error(`file '${schema_item_type._source.filename}' line ${schema_item_type._source.type.line} col ${schema_item_type._source.type.col}: schema name on schema item key "${schema_item.key}" is not defined`);
      }

      // search on processed schema
      const actual_schema1 = result.list_schema.find(e => e.name == schema_name);
      if (!actual_schema1) {

        // search on unprocessed schema
        const actual_schema2 = ast_result.list_schema.find(e => e.name == schema_name);
        if (!actual_schema2) {
          throw new Error(`file '${schema_item_type._source.filename}' line ${schema_item_type._source.type.line} col ${schema_item_type._source.type.col}: schema '${schema_name}' on schema item key "${schema_item.key}" is not defined`);
        }
      }
      return {
        type: 'schema',
        type_native: 'schema',
        subtype_native: schema_item_type.subtype_native,
        required: schema_item_type.required ?? false,
        array_dimension: schema_item_type.array_dimension ?? 0
      };
    default:
      const native_type = schema_item_type.type_native;
      if (!native_type) {
        throw new Error(`file '${schema_item_type._source.filename}' line ${schema_item_type._source.type.line} col ${schema_item_type._source.type.col}: native type on schema item key "${schema_item.key}" is not defined`);
      }
      switch (native_type) {
        case 'number':
        case 'string':
        case 'boolean':
          break;
        default:
          throw new Error(`file '${schema_item_type._source.filename}' line ${schema_item_type._source.type.line} col ${schema_item_type._source.type.col}: native type '${native_type}' on schema item key "${schema_item.key}" is not supported, expected native type: string|number|boolean`);
      }
      return {
        type: 'native',
        type_native: native_type,
        required: schema_item_type.required ?? false,
        array_dimension: schema_item_type.array_dimension ?? 0
      };
  }
}

export function check_schema_item_type_inline_schema(schema_item_type: AST_SchemaItemType, schema_item: AST_SchemaItem, schema_items: NVSchemaItem[], ast_items: AST_SchemaItem[], ast_result: AST_Result, result: NVResult): NVSchemaItemType {
  const items: NVSchemaItem[] = [];
  let inline_schema_item: AST_SchemaItem | undefined;
  while (inline_schema_item = schema_item_type.type_inline_schema!.shift()) items.push(check_schema_item(inline_schema_item, items, ast_items, ast_result, result));
  return {
    type: 'inline-schema',
    type_inline_schema: items,
    required: schema_item_type.required ?? false,
    array_dimension: schema_item_type.array_dimension ?? 0
  };
}
