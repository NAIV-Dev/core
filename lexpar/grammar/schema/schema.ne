@{%
  const moo = require('../../lexer/moo');
  const lexer = moo.compile(require('../../lexer/lexer.js'));
%}

@lexer lexer

schema -> %newline:* %whitespace:* "schema" %whitespace %variable %whitespace:* %lbrack schema_item:* (%whitespace | %newline) %rbrack %whitespace:* %newline:*
schema_type -> %whitespace %variable %whitespace:* %lbrack schema_item:* %newline:* %whitespace:* %rbrack %whitespace:* %newline:*
schema_item -> %whitespace:* %newline %whitespace %variable var_type item_rule:?
schema_ref -> %whitespace:* %newline %whitespace %variable  item_rule:?
var_type -> item_type | table_ref | schema_type
item_type -> %whitespace %variable
table_ref -> %whitespace %variable %dot %variable
item_rule -> %whitespace "required"