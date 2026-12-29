// Классы CSS Module и токены пишутся в snake_case: .card_header, --surface_hover.
// Правило ловит kebab-case и camelCase: с ними классы, переменные и токены
// расходятся по стилю между файлами, и поиск по проекту перестаёт работать.
//
// Конфиг проверяет только имена и не трогает оформление. Если в проекте уже есть
// stylelint-конфиг, перенеси блок rules туда, а этот файл не подключай.
const SNAKE = '^[a-z][a-z0-9]*(_[a-z0-9]+)*$';

const config = {
  overrides: [
    {
      files: ['packages/loadshape/src/skeleton.css'],
      rules: {
        // ADR 0003, 0013 and 0014 reserve these private properties for painting and visibility.
        'custom-property-pattern': [
          '^(?:[a-z][a-z0-9]*(_[a-z0-9]+)*|_skeleton_(play|delay|h|a|b|mask|x))$',
        ],
      },
    },
  ],
  rules: {
    'selector-class-pattern': [
      SNAKE,
      { message: 'Класс пишется в snake_case: .card_header, а не .card-header' },
    ],
    'custom-property-pattern': [
      SNAKE,
      { message: 'Переменная пишется в snake_case: --surface_hover, а не --surface-hover' },
    ],
  },
};

export default config;
