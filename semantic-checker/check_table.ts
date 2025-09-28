import { AST_Table } from "../td-parser/parse_table";
import { AST_TableField } from "../td-parser/parse_table_field";
import { AST_Result } from "../td-parser/parser";
import { check_table_field, NVTableField } from "./check_table_field";
import { NVResult } from "./checker";

export interface NVTable {
  name: string
  fields: NVTableField[]
}

export function check_table(item: AST_Table, ast_result: AST_Result, result: NVResult): NVTable {
  const name: string = item.name;
  for (const _table of ast_result.list_table) {
    if (_table.name == name) {
      throw new Error(`file '${item._source.filename}' line ${item._source.name.line} col ${item._source.name.col}: Duplicate table name "${name}" declaration on file '${_table._source.filename}' line ${_table._source.name.line} col ${_table._source.name.col}`);
    }
  }

  const fields: NVTableField[] = [];
  let column: AST_TableField | undefined;
  while (column = item.fields.shift()) fields.push(check_table_field(column, fields, item, ast_result, result));

  return { name, fields };
}
