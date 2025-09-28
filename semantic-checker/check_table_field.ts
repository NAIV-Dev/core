import { AST_Table } from "../td-parser/parse_table";
import { AST_TableField } from "../td-parser/parse_table_field";
import { AST_Result } from "../td-parser/parser";
import { check_table_field_type, NVTableFieldType } from "./check_table_field_type";
import { NVResult } from "./checker";

export interface NVTableField {
  column_name: string
  type: NVTableFieldType
}

export function check_table_field(field: AST_TableField, fields: NVTableField[], item: AST_Table, ast_result: AST_Result, result: NVResult): NVTableField {
  const column_name: string = field.column_name;
  for (const _field of item.fields) {
    if (_field.column_name == column_name) {
      throw new Error(`file '${item._source.filename}' line ${item._source.name.line} col ${item._source.name.col}: duplicate column name "${column_name}" declaration on file '${_field._source.filename}' line ${_field._source.column_name.line} col ${_field._source.column_name.col}`);
    }
  }
  const type: NVTableFieldType = check_table_field_type(field, item, ast_result, result);
  return { column_name, type };
}
