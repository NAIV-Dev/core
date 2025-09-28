import { AST_Flow } from "../td-parser/parse_flow";
import { AST_Result } from "../td-parser/parser";
import { NVResult } from "./checker";

export interface NVFlow {
  name: string
  items: string[]
}

export function check_flow(item: AST_Flow, ast_result: AST_Result, result: NVResult): NVFlow {
  const name: string = item.name;
  for (const _flow of ast_result.list_flow) {
    if (_flow.name == name) {
      throw new Error(`file '${item._source.filename}' line ${item._source.name.line} col ${item._source.name.col}: duplicate flow name "${name}" declaration on file '${_flow._source.filename}' line ${_flow._source.name.line} col ${_flow._source.name.col}`);
    }
  }
  throw new Error(`TODO: implement flow semantic analysis`);
}
