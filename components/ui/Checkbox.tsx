import React from 'react';

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
    indeterminate?: boolean;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({ className, indeterminate, ...props }, ref) => {
    const internalRef = React.useRef<HTMLInputElement>(null);

    React.useLayoutEffect(() => {
        const inputRef = ref && typeof ref !== 'function' ? ref.current : internalRef.current;
        if (inputRef) {
            inputRef.indeterminate = indeterminate ?? false;
        }
    }, [ref, indeterminate]);

    return (
        <input
            type="checkbox"
            ref={ref || internalRef}
            className={`h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground ${className}`}
            {...props}
        />
    );
});
Checkbox.displayName = 'Checkbox';

export { Checkbox };
