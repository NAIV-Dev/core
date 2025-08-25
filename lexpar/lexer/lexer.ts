module.exports = {
  whitespace           : /[ \t]+/,
  number               : /\-?[0-9]+/,
  double_quoted_string : /"(?:\\["\\]|[^\n"\\])*"/,
  single_quoted_string : /'(?:\\['\\]|[^\n'\\])*'/,
  enum                 : 'enum',
  variable             : /[A-Za-z\_][\w\-]*/,
  lparen               : '(',
  rparen               : ')',
  lbrack               : '{',
  rbrack               : '}',
  eq                   : '=',
  dot                  : '.',
  comma                : ',',
  slash                : '/',
  newline              : { match: /\n|\r\n/, lineBreaks: true },
  free                 : /./
}
