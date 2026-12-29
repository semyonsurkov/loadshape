import {
  forwardRef,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type PropsWithoutRef,
  type Ref,
  type RefAttributes,
} from 'react';
import { LOADING_STATE } from './loadingState';

export interface BlockProps extends HTMLAttributes<HTMLDivElement> {
  loading: boolean;
  ref?: Ref<HTMLDivElement>;
}

export const Block: ForwardRefExoticComponent<
  PropsWithoutRef<BlockProps> & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, BlockProps>(function Block({ loading, ...props }, ref) {
  return <div {...props} ref={ref} {...(loading && LOADING_STATE)} />;
});
