import { AST_Table } from "../td-parser/parse_table";
import { AST_TableField } from "../td-parser/parse_table_field";
import { AST_Result } from "../td-parser/parser";
import { NVResult } from "./checker";

export interface NVTableFieldType {
  kind: 'native' | 'relation' | 'enum'
  type: string
  subtype?: string
  param1?: number
  param2?: number
  default_value?: number | string | boolean
  primary_key: boolean
  unique: boolean
  autoincrement: boolean
  nullable: boolean
}

export function check_table_field_type(field: AST_TableField, item: AST_Table, ast_result: AST_Result, result: NVResult): NVTableFieldType {
  let type: string = field.type.type;
  let subtype: string | undefined;
  let param1: number | undefined;
  let param2: number | undefined;
  let kind: 'native' | 'relation' | 'enum' = 'native';

  switch (type) {
    case 'enum':
      if (!field.type.subtype) {
        throw new Error(`file '${item._source.filename}' line ${field._source.type.line} col ${field._source.type.col}: missing enum name. Enum type must have enum name, e.g.: enum.MyEnum`);
      }
      let enum_exist = false;
      for (const e of result.list_enum) {
        enum_exist ||= field.type.subtype == e.name;
        if (enum_exist) break;
      }
      if (!enum_exist) {
        throw new Error(`file '${item._source.filename}' line ${field._source.type.line} col ${field._source.type.col}: enum "${field.type.subtype}" is undefined`);
      }
      subtype = field.type.subtype;
      kind = 'enum';
      break;
    case 'bigint':
    case 'int8':
    case 'bigserial':
    case 'serial8':
    case 'boolean':
    case 'bool':
    case 'box':
    case 'bytea':
    case 'cidr':
    case 'circle':
    case 'date':
    case 'float':
    case 'float8':
    case 'inet':
    case 'integer':
    case 'int':
    case 'int4':
    case 'json':
    case 'jsonb':
    case 'line':
    case 'lseg':
    case 'macaddr':
    case 'macaddr8':
    case 'money':
    case 'path':
    case 'pg_lsn':
    case 'pg_snapshot':
    case 'point':
    case 'polygon':
    case 'real':
    case 'float4':
    case 'smallint':
    case 'int2':
    case 'smallserial':
    case 'serial2':
    case 'serial':
    case 'serial4':
    case 'text':
    case 'timetz':
    case 'timestamptz':
    case 'tsquery':
    case 'tsvector':
    case 'txid_snapshot':
    case 'uuid':
    case 'xml':

    // this types exists?
    case 'abstime':
    case 'datetime':
    case 'interval':
    case 'reltime':
    case 'timespan':

      break;
    case 'bit':
    case 'varbit':
    case 'char':
    case 'varchar':
    case 'time':
    case 'timestamp':
    case 'tinyint':
      // one parameter or none
      param1 = field.type.param1;
      break;
    case 'numeric':
    case 'decimal':
      // two parameters or none
      const has_param1 = field.type.param1 !== undefined ? 1 : 0;
      const has_param2 = field.type.param2 !== undefined ? 1 : 0;
      if (has_param1 ^ has_param2) {
        throw new Error(`file '${item._source.filename}' line ${field._source.type.line} col ${field._source.type.col}: type "${type}" require 0 or 2 parameters`);
      }
      param1 = field.type.param1;
      param2 = field.type.param2;
      break;
    default:
      // must be table relation
      if (!field.type.subtype) {
        throw new Error(`file '${item._source.filename}' line ${field._source.type.line} col ${field._source.type.col}: unsupported type "${type}"`);
      }

      kind = 'relation';

      // search on current table
      if (item.name == field.type.type) {
        subtype = field.type.subtype;
        break;
      }

      // search on processed table
      const ref_table = result.list_table.find(t => t.name == type);
      if (ref_table) {
        const ref_field = ref_table.fields.find(f => f.column_name == field.type.subtype);
        if (ref_field) {
          subtype = field.type.subtype;
          break;
        }
        throw new Error(`file '${item._source.filename}' line ${field._source.type.line} col ${field._source.type.col}: foreign key "${field.type.subtype}" is not defined on table "${type}"`);
      } else {

        // search on unprocessed table
        const f_ref_table = ast_result.list_table.find(t => t.name == type);
        if (f_ref_table) {
          const f_ref_field = f_ref_table.fields.find(f => f.column_name == field.type.subtype);
          if (f_ref_field) {
            subtype = field.type.subtype;
            break;
          }
          throw new Error(`file '${item._source.filename}' line ${field._source.type.line} col ${field._source.type.col}: foreign key "${field.type.subtype}" is not defined on table "${type}"`);
        }
      }
      throw new Error(`file '${item._source.filename}' line ${field._source.type.line} col ${field._source.type.col}: table "${type}" is undefined`);
  }

  const default_value = field.type.attributes?.find(attr => attr.key == 'default')?.value;
  const primary_key = Boolean(field.type.attributes?.find(attr => attr.key == 'pk' || attr.key == 'primary-key')?.value);
  const unique = Boolean(field.type.attributes?.find(attr => attr.key == 'uniq' || attr.key == 'unique')?.value);
  const autoincrement = Boolean(field.type.attributes?.find(attr => attr.key == 'inc' || attr.key == 'increment' || attr.key == 'autoincrement')?.value);
  const nullable = !Boolean(field.type.attributes?.find(attr => attr.key == 'notnull')?.value);
  
  return { kind, type, subtype, param1, param2, default_value, primary_key, unique, autoincrement, nullable };
}
