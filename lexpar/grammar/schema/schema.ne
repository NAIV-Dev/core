@{%
  const moo = require('../../lexer/moo');
  const lexer = moo.compile(require('../../lexer/lexer.js'));
%}

@lexer lexer

schema -> %newline:* %whitespace:* "schema" %whitespace %variable %whitespace:* %lbrack schema_item:* (%whitespace | %newline) %rbrack %whitespace:* %newline:*
schema_item -> (schema_line | schema_block) item_rule:?

schema_line -> %whitespace:* %newline %whitespace %variable array_type:? var_type

schema_block -> %whitespace:* %newline %whitespace %variable %whitespace:* array_type:? %lbrack schema_item:* %whitespace:* %newline:* %whitespace:* %rbrack

var_type -> table_ref | item_type

array_type -> %whitespace "array" %whitespace:*
item_type -> %whitespace %variable
table_ref -> %whitespace %variable %dot %variable
item_rule -> %whitespace "required"