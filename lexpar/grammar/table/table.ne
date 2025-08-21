@{%
  const moo = require('../../lexer/moo');
  const lexer = moo.compile(require('../../lexer/lexer.js'));
%}

@lexer lexer

table -> "table" %whitespace %variable %whitespace:* %lbrack
