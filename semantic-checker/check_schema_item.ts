import { AST_Schema } from "../td-parser/parse_schema";
import { AST_SchemaItem } from "../td-parser/parse_schema_item";
import { AST_Result } from "../td-parser/parser";
import { check_schema_item_type_inline_schema, check_schema_item_type_normal, NVSchemaItemType } from "./check_schema_item_type";
import { NVResult } from "./checker";

export interface NVSchemaItem {
  key: string
  type: NVSchemaItemType
}

export function check_schema_item(schema_item: AST_SchemaItem, schema_items: NVSchemaItem[], ast_items: AST_SchemaItem[], ast_result: AST_Result, result: NVResult): NVSchemaItem {
  const key: string = schema_item.key;
  for (const _schema_item of ast_items) {
    if (_schema_item.key == key) {
      throw new Error(`file '${schema_item._source.filename}' line ${schema_item._source.key.line} col ${schema_item._source.key.col}: duplicate schema item key "${key}" declaration on file '${_schema_item._source.filename}' line ${_schema_item._source.key.line} col ${_schema_item._source.key.col}`);
    }
  }
  
  let type: NVSchemaItemType;
  switch (schema_item.type.type) {
    case "inline-schema":
      type = check_schema_item_type_inline_schema(schema_item.type, schema_item, schema_items, ast_items, ast_result, result);
      break;
    case "normal":
      type = check_schema_item_type_normal(schema_item.type, schema_item, schema_items, ast_items, ast_result, result);
      break;
  }
  
  return {
    key,
    type
  };
}
