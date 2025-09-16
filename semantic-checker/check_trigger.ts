import { AST_Trigger } from "../td-parser/parse_trigger";
import { AST_Result } from "../td-parser/parser";
import { NVResult } from "./checker";

export interface NVTrigger {
  name: string
  items: string[]
}

export function check_trigger(item: AST_Trigger, ast_result: AST_Result, result: NVResult): NVTrigger {
  throw new Error(`TODO: implement trigger semantic analysis`);
}
