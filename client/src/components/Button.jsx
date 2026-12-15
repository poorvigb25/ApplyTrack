import { forwardRef } from 'react';

const Button = forwardRef(function Button({ variant = 'primary', icon: Icon, children, ...props }, ref) {
  return (
    <button ref={ref} type="button" className={`btn btn-${variant}`} {...props}>
      {Icon && <Icon size={15} aria-hidden="true" />}
      {children}
    </button>
  );
});

export default Button;
