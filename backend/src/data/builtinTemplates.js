// Built-in templates. They use placeholders that the user fills from their own schema:
//   {{table}}  - a table in the chosen database
//   {{column}} - a column of that table
//   {{metric}} - a numeric column of that table
//   {{value}}  - a number typed by the user
// Nothing here refers to a fixed table or column.
const BUILTIN_TEMPLATES = [
  {
    id: 'builtin-employee-report',
    name: 'Employee Report',
    description: 'List every row in a table, sorted by a column you choose.',
    category: 'Reports',
    queryType: 'SELECT',
    sql: 'SELECT *\nFROM {{table}}\nORDER BY {{column}} ASC\nLIMIT 50;',
  },
  {
    id: 'builtin-sales-analysis',
    name: 'Sales Analysis',
    description: 'Count records and total a number column for each group.',
    category: 'Analytics',
    queryType: 'SELECT',
    sql: 'SELECT {{column}}, COUNT(*) AS records, SUM({{metric}}) AS total\nFROM {{table}}\nGROUP BY {{column}}\nORDER BY total DESC;',
  },
  {
    id: 'builtin-student-performance',
    name: 'Student Performance',
    description: 'Average a score per group and keep only groups at or above a threshold.',
    category: 'Academics',
    queryType: 'SELECT',
    sql: 'SELECT {{column}}, AVG({{metric}}) AS average_score\nFROM {{table}}\nGROUP BY {{column}}\nHAVING AVG({{metric}}) >= {{value}}\nORDER BY average_score DESC;',
  },
  {
    id: 'builtin-find-duplicates',
    name: 'Find Duplicates',
    description: 'Show values that appear more than once in a column.',
    category: 'Data quality',
    queryType: 'SELECT',
    sql: 'SELECT {{column}}, COUNT(*) AS occurrences\nFROM {{table}}\nGROUP BY {{column}}\nHAVING COUNT(*) > 1;',
  },
  {
    id: 'builtin-recent-records',
    name: 'Recent Records',
    description: 'The newest rows, ordered by a column such as created date or id.',
    category: 'Basics',
    queryType: 'SELECT',
    sql: 'SELECT *\nFROM {{table}}\nORDER BY {{column}} DESC\nLIMIT {{value}};',
  },
  {
    id: 'builtin-missing-values',
    name: 'Missing Values',
    description: 'Find rows where a column is empty.',
    category: 'Data quality',
    queryType: 'SELECT',
    sql: 'SELECT *\nFROM {{table}}\nWHERE {{column}} IS NULL;',
  },
];

const findBuiltin = (id) => BUILTIN_TEMPLATES.find((t) => t.id === id) || null;

module.exports = { BUILTIN_TEMPLATES, findBuiltin };
