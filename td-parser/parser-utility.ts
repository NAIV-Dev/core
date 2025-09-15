export interface AST_Token_Source {
  from_line: number
  from_col: number
  to_line: number
  to_col: number
}

export interface Token_Source {
  line: number
  col: number
}
