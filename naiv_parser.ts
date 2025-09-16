import { NVResult, semantic_checker } from "./semantic-checker/checker";
import { top_down_parser } from "./td-parser/parser";

export function naiv_parser(code: string): NVResult {
  return semantic_checker(top_down_parser(code));
}
