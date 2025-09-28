import { NVResult, semantic_checker } from "./semantic-checker/checker";
import { AST_Result, top_down_parser } from "./td-parser/parser";

export function naiv_parser(code: string): NVResult {
  return semantic_checker(top_down_parser(code, 'default'));
}

export function naiv_parse_multiple(files: {path: string, code: string}[]): NVResult {
  const list_filepath: string[] = files.map(f => f.path);

  const accumulator_ast_result: AST_Result = {
    list_enum: [],
    list_table: [],
    list_schema: [],
    list_api: [],
    list_flow: [],
    list_cron: [],
    list_trigger: [],
  };
  for (const filepath of list_filepath) {
    try {
      const file = files.find(f => f.path == filepath)!;
      const ast_result = top_down_parser(file.code, filepath);
      accumulator_ast_result.list_enum = [...accumulator_ast_result.list_enum, ...ast_result.list_enum];
      accumulator_ast_result.list_table = [...accumulator_ast_result.list_table, ...ast_result.list_table];
      accumulator_ast_result.list_schema = [...accumulator_ast_result.list_schema, ...ast_result.list_schema];
      accumulator_ast_result.list_api = [...accumulator_ast_result.list_api, ...ast_result.list_api];
      accumulator_ast_result.list_flow = [...accumulator_ast_result.list_flow, ...ast_result.list_flow];
      accumulator_ast_result.list_cron = [...accumulator_ast_result.list_cron, ...ast_result.list_cron];
      accumulator_ast_result.list_trigger = [...accumulator_ast_result.list_trigger, ...ast_result.list_trigger];
    } catch (err: any) {
      throw new Error(`error on file '${filepath}': ${err?.toString()}`);
    }
  }
  return semantic_checker(accumulator_ast_result);
}

export function naiv_parse_folder(folder_abs_path: string, bin: { fs: any, path: any }): NVResult {
  if (!bin.fs || !bin.path) {
    throw new Error(`fs and path library is undefined`);
  }
  const ext = '.naiv';
  const list_filepath: {path: string, code: string}[] = (bin.fs.readdirSync(folder_abs_path) as any[])
    .filter(file => bin.path.extname(file).toLowerCase() === ext.toLowerCase())
    .map(file => bin.path.join(folder_abs_path, file))
    .map(path => ({
      path,
      code: bin.fs.readFileSync(path, 'utf-8')
    }));
  
  return naiv_parse_multiple(list_filepath);
}
