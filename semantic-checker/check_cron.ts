import { AST_Cron } from "../td-parser/parse_cron";
import { AST_Result } from "../td-parser/parser";
import { NVResult } from "./checker";

export interface NVCron {
  name: string
  items: string[]
}

export function check_cron(item: AST_Cron, ast_result: AST_Result, result: NVResult): NVCron {
  throw new Error(`TODO: implement cron semantic analysis`);
}
