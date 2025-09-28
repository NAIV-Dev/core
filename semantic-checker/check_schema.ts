import { AST_Schema } from "../td-parser/parse_schema";
import { AST_Result } from "../td-parser/parser";
import { NVResult } from "./checker";

export interface NVSchema {
  name: string
  items: string[]
}

export function check_schema(item: AST_Schema, ast_result: AST_Result, result: NVResult): NVSchema {
  const name: string = item.name;
  for (const _schema of ast_result.list_schema) {
    if (_schema.name == name) {
      throw new Error(`file '${item._source.filename}' line ${item._source.name.line} col ${item._source.name.col}: duplicate schema name "${name}" declaration on file '${_schema._source.filename}' line ${_schema._source.name.line} col ${_schema._source.name.col}`);
    }
  }
  throw new Error(`TODO: implement schema semantic analysis`);
}
