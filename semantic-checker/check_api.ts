import { AST_API } from "../td-parser/parse_api";
import { AST_Result } from "../td-parser/parser";
import { check_api_data, NVAPIData } from "./check_api_data";
import { NVResult } from "./checker";

export interface NVAPI {
  method: string
  url_path: string
  data: NVAPIData
}

export function check_api(item: AST_API, ast_result: AST_Result, result: NVResult): NVAPI {
  const method: string = item.method;
  const url_path: string = item.url_path;
  for (const api of ast_result.list_api) {
    if (api.method == method && api.url_path == url_path) {
      throw new Error(`file '${item._source.filename}' line ${item._source.method.line} col ${item._source.method.col}: duplicate api "${method} ${url_path}" declaration on file '${api._source.filename}' line ${api._source.method.line} col ${api._source.method.col}`);
    }
  }

  const data = check_api_data(item.data, item, ast_result, result);

  return { method, url_path, data };
}
