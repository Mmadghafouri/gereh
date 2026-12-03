import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cn } from '@/lib/utils';

/** The demo's button: square, at least 48px tall, in the page's dye, ink on hover. */
const buttonClass =
  'inline-flex min-h-12 cursor-pointer items-center justify-center bg-dye px-[1.6rem] py-[.6rem] text-on-dye hover:bg-ink hover:text-stone disabled:cursor-not-allowed disabled:opacity-60';

function Button({ className, ...props }: ButtonPrimitive.Props) {
  return <ButtonPrimitive data-slot="button" className={cn(buttonClass, className)} {...props} />;
}

export { Button, buttonClass };
