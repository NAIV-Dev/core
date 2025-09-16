import { AST_API } from "../td-parser/parse_api";
import { AST_Result } from "../td-parser/parser";
import { NVResult } from "./checker";

export interface NVAPI {
  name: string
  items: string[]
}

export function check_api(item: AST_API, ast_result: AST_Result, result: NVResult): NVAPI {
  throw new Error(`TODO: implement api semantic analysis`);
}
