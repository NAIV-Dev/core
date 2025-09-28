import { AST_API } from "../td-parser/parse_api";
import { AST_APIData } from "../td-parser/parse_api_data";
import { AST_SchemaItem } from "../td-parser/parse_schema_item";
import { AST_Result } from "../td-parser/parser";
import { check_api_data_return_type, NVAPIDataReturnType } from "./check_api_data_return_type";
import { check_schema_item, NVSchemaItem } from "./check_schema_item";
import { NVResult } from "./checker";

export interface NVAPIData {
  alias?: string
  descriptions: string[]
  headers?: NVSchemaItem[]
  query?: NVSchemaItem[]
  path?: NVSchemaItem[]
  body?: NVSchemaItem[]
  return_type: NVAPIDataReturnType
}

export function check_api_data(item_data: AST_APIData, item: AST_API, ast_result: AST_Result, result: NVResult): NVAPIData {
  const alias: string | undefined = item_data.alias;
  const descriptions: string[] = item_data.descriptions;
  
  const headers: NVSchemaItem[] = [];
  if (item_data.headers) {
    let schema_item: AST_SchemaItem | undefined;
    while (schema_item = item_data.headers.shift()) headers.push(check_schema_item(schema_item, headers, item_data.headers, ast_result, result));
  }

  const query: NVSchemaItem[] = [];
  if (item_data.query) {
    let schema_item: AST_SchemaItem | undefined;
    while (schema_item = item_data.query.shift()) query.push(check_schema_item(schema_item, query, item_data.query, ast_result, result));
  }

  const path: NVSchemaItem[] = [];
  if (item_data.path) {
    let schema_item: AST_SchemaItem | undefined;
    while (schema_item = item_data.path.shift()) path.push(check_schema_item(schema_item, path, item_data.path, ast_result, result));
  }

  const body: NVSchemaItem[] = [];
  if (item_data.body) {
    let schema_item: AST_SchemaItem | undefined;
    while (schema_item = item_data.body.shift()) body.push(check_schema_item(schema_item, body, item_data.body, ast_result, result));
  }

  if (!item.data.return_type) {
    throw new Error(`file '${item._source.filename}' line ${item._source.method.line} col ${item._source.method.col}: return type on api "${item.method} ${item.url_path}" is not defined`);
  }

  const return_type = check_api_data_return_type(item.data.return_type, item_data, item, ast_result, result);

  return { alias, descriptions, headers, query, path, body, return_type };
}
