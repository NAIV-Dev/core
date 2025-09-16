import { AST_API } from "../td-parser/parse_api";
import { AST_Cron } from "../td-parser/parse_cron";
import { AST_Enum } from "../td-parser/parse_enum";
import { AST_Flow } from "../td-parser/parse_flow";
import { AST_Schema } from "../td-parser/parse_schema";
import { AST_Table } from "../td-parser/parse_table";
import { AST_Trigger } from "../td-parser/parse_trigger";
import { AST_Result } from "../td-parser/parser";
import { check_api, NVAPI } from "./check_api";
import { check_cron, NVCron } from "./check_cron";
import { check_enum, NVEnum } from "./check_enum";
import { check_flow, NVFlow } from "./check_flow";
import { check_schema, NVSchema } from "./check_schema";
import { check_table, NVTable } from "./check_table";
import { check_trigger, NVTrigger } from "./check_trigger";

export interface NVResult {
  list_enum: NVEnum[]
  list_table: NVTable[]
  list_schema: NVSchema[]
  list_api: NVAPI[]
  list_flow: NVFlow[]
  list_cron: NVCron[]
  list_trigger: NVTrigger[]
}

export function semantic_checker(ast_result: AST_Result): NVResult {
  const result: NVResult = {
    list_enum: [],
    list_table: [],
    list_schema: [],
    list_api: [],
    list_flow: [],
    list_cron: [],
    list_trigger: [],
  }

  let ast_enum: AST_Enum | undefined;
  while (ast_enum = ast_result.list_enum.shift()) result.list_enum.push(check_enum(ast_enum, ast_result, result));

  let ast_table: AST_Table | undefined;
  while (ast_table = ast_result.list_table.shift()) result.list_table.push(check_table(ast_table, ast_result, result));

  let ast_schema: AST_Schema | undefined;
  while (ast_schema = ast_result.list_schema.shift()) result.list_schema.push(check_schema(ast_schema, ast_result, result));

  let ast_api: AST_API | undefined;
  while (ast_api = ast_result.list_api.shift()) result.list_api.push(check_api(ast_api, ast_result, result));

  let ast_flow: AST_Flow | undefined;
  while (ast_flow = ast_result.list_flow.shift()) result.list_flow.push(check_flow(ast_flow, ast_result, result));

  let ast_cron: AST_Cron | undefined;
  while (ast_cron = ast_result.list_cron.shift()) result.list_cron.push(check_cron(ast_cron, ast_result, result));

  let ast_trigger: AST_Trigger | undefined;
  while (ast_trigger = ast_result.list_trigger.shift()) result.list_trigger.push(check_trigger(ast_trigger, ast_result, result));

  return result;
}
