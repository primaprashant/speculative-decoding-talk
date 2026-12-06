import type { ThemeRegistration } from 'shiki';

// Muted syntax colors from anandprashant.com.
const colors = {
  ink: '#1A1A1A',
  comment: '#696969',
  keyword: '#2B4C8C',
  string: '#3F6B3A',
  number: '#9A5B13',
  function: '#7A3E78',
  class: '#8A3B2E',
  punctuation: '#5A5A5A',
};

const theme: ThemeRegistration = {
  name: 'paper',
  type: 'light',
  colors: { 'editor.background': '#FFFFFF', 'editor.foreground': colors.ink },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: colors.comment } },
    { scope: ['keyword', 'storage', 'keyword.operator.logical', 'constant.language'], settings: { foreground: colors.keyword } },
    { scope: ['string', 'punctuation.definition.string'], settings: { foreground: colors.string } },
    { scope: ['constant.numeric'], settings: { foreground: colors.number } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call.generic'], settings: { foreground: colors.function } },
    { scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'], settings: { foreground: colors.class } },
    { scope: ['punctuation', 'keyword.operator'], settings: { foreground: colors.punctuation } },
  ],
};

export default theme;
