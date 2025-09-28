import { AST_API } from "../td-parser/parse_api";
import { AST_APIData } from "../td-parser/parse_api_data";
import { AST_APIReturnType } from "../td-parser/parse_api_data_return_type";
import { AST_SchemaItem } from "../td-parser/parse_schema_item";
import { AST_Result } from "../td-parser/parser";
import { check_schema_item, NVSchemaItem } from "./check_schema_item";
import { check_schema_item_type_inline_schema, check_schema_item_type_normal, NVSchemaItemType } from "./check_schema_item_type";
import { NVResult } from "./checker";

export interface NVAPIDataReturnType {
  kind: 'stream' | 'normal'
  type: NVSchemaItemType
}

export function check_api_data_return_type(return_type: AST_APIReturnType, item_data: AST_APIData, item: AST_API, ast_result: AST_Result, result: NVResult): NVAPIDataReturnType {
  const kind = return_type.kind;
  
  let type: NVSchemaItemType;
  switch (return_type.type.type) {
    case "inline-schema":
      type = check_schema_item_type_inline_schema(return_type.type, {} as any, {} as any, [], ast_result, result);
      break;
    case "normal":
      type = check_schema_item_type_normal(return_type.type, {} as any, {} as any, [], ast_result, result);
      break;
  }

  return { kind, type };
}
