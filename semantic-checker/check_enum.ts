import { AST_Enum } from "../td-parser/parse_enum"
import { AST_Result } from "../td-parser/parser";
import { NVResult } from "./checker";

export interface NVEnum {
  name: string
  items: string[]
}

export function check_enum(item: AST_Enum, ast_result: AST_Result, result: NVResult): NVEnum {
  const name: string = item.name;
  for (const _enum of ast_result.list_enum) {
    if (_enum.name == name) {
      throw new Error(`file '${item._source.filename}' line ${item._source.name.line} col ${item._source.name.col}: Duplicate enum name "${name}" declaration on file '${_enum._source.filename}' line ${_enum._source.name.line} col ${_enum._source.name.col}`);
    }
  }
  const items: string[] = [];
  let e: string | undefined;
  while (e = item.items.shift()) {
    if (items.includes(e)) {
      throw new Error(`file '${item._source.filename}' line ${item._source._all.from_line} col ${item._source._all.from_col}: Duplicate enum value "${e}" on enum ${name}`);
    }
    items.push(e);
  }
  return { name, items };
}
