import { IS_REACT_19 } from '../utils/reactVersion';

export const LOADING_STATE: Readonly<Record<string, string | boolean>> = {
  'data-skeleton': 'loading',
  inert: IS_REACT_19 ? true : '',
};
