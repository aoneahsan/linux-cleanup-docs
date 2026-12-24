import {themes, type PrismTheme} from 'prism-react-renderer';

/** GitHub's light code colours that miss 4.5:1 on the code background, each darkened within its own hue. */
const READABLE: Record<string, string> = {
  '#999988': '#66665a',
  '#e3116c': '#c00f5b',
  '#36acaa': '#1b706e',
  '#00a4db': '#006c91',
  '#d73a49': '#b8293a',
};

const {github, dracula} = themes;

/** GitHub's light theme with every colour readable (WCAG 1.4.3). */
export const lightCode: PrismTheme = {
  ...github,
  styles: github.styles.map((rule) => {
    const color = rule.style.color && READABLE[rule.style.color.toLowerCase()];
    return color ? {...rule, style: {...rule.style, color}} : rule;
  }),
};

/** Dracula with its comment grey lifted to 5.4:1 on the block's background; the rest already reads well. */
export const darkCode: PrismTheme = {
  ...dracula,
  styles: dracula.styles.map((rule) => (rule.types.includes('comment') ? {...rule, style: {...rule.style, color: '#93a0cb'}} : rule)),
};
