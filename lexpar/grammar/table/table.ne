@{%
  const moo = require('../../lexer/moo');
  const lexer = moo.compile(require('../../lexer/lexer.js'));
%}

@lexer lexer

# table -> %newline:* %whitespace:* "table" %whitespace %variable %whitespace:* %lbrack table_item:* (%whitespace | %newline) %rbrack:*{% ([_0, _1, _2, _3, table_name, _5, _6, table_items])=>({name: table_name, items: table_items})%}
# table_item -> %whitespace:* %newline %whitespace %variable (item_type | enum_var | table_var) item_rules:* {%([_0, _1, _2, var_name, var_type, rules])=>({variable:var_name, type: var_type, rules})%}
# item_type -> %whitespace %variable %number:* item_param:* {%([_0, var_type, number, parameter])=>({var_type:var_type.value, number, parameter})%}
# enum_var -> %whitespace "enum" %dot %variable %number:* {%([_0, _1, _2, enum_variable, number])=>({enum: enum_variable+number})%}
# table_var -> %whitespace %variable %dot %variable {%([_0, table_name, ref_var])=>({table_name, ref_var})%}
# item_param -> %lparen %whitespace:* %number:* item_param2:* %whitespace:* %rparen {%([lparen, _1, param1, param2, _4, rparen])=>({lparen:lparen.value, param1, param2, rparen:rparen.value})%}
# item_param2 -> %whitespace:* %comma %whitespace:* %number {%([_0, comma, _2, param2])=>({comma:comma.value, param2})%}
# item_rules -> %whitespace %variable default_rules:? {%([_0, rule, defaultVal]) => ({rule: rule.value, value: defaultVal || null})%}
# default_rules -> %whitespace:* %eq %whitespace:* (%number | %double_quoted_string | %variable) {%([_0, eq, _2, val]) => val%}

table -> %newline:* %whitespace:* "table" %whitespace %variable %whitespace:* %lbrack table_item:* (%whitespace | %newline) %rbrack:* %whitespace:* %newline:* {% ([_0, _1, _2, _3, table_name, _5, _6, table_items])=>({name: table_name, items: table_items})%}
table_item -> %whitespace:* %newline %whitespace %variable var_type item_rules:* {%([_0, _1, _2, var_name, var_type, rules])=>({variable:var_name, type: var_type, rules})%}

var_type -> (table_ref | item_type | enum_var)
item_type -> %whitespace %variable %number:* item_param:* {%([_0, var_type, number, parameter])=>({var_type:var_type.value, number, parameter})%}
table_ref -> %whitespace %variable %dot %variable {%([_0, table_name, ref_var])=>({table_name, ref_var})%}
enum_var -> %whitespace ("enum") %dot %variable %number:* {%([_0, _1, _2, enum_variable, number])=>({enum: enum_variable.value+number})%}
item_param -> %lparen %whitespace:* %number:* item_param2:* %whitespace:* %rparen {%([lparen, _1, param1, param2, _4, rparen])=>({lparen:lparen.value, param1, param2, rparen:rparen.value})%}
item_param2 -> %whitespace:* %comma %whitespace:* %number {%([_0, comma, _2, param2])=>({comma:comma.value, param2})%}
item_rules -> %whitespace %variable default_rules:? {%([_0, rule, defaultVal]) => ({rule: rule.value, value: defaultVal || null})%}
default_rules -> %whitespace:* %eq %whitespace:* (%number | %double_quoted_string | %variable) {%([_0, eq, _2, val]) => val%}