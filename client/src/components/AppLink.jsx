import React from 'react';

/**
 * Crawlable SPA-enhanced internal link.
 * Renders a real <a href> so search engines, JS-disabled browsers, middle-click,
 * Cmd/Ctrl-click, and "Open link in new tab" all work natively.
 */
export default function AppLink({
  to,
  navigate,
  onClick,
  children,
  className = '',
  current = false,
  ...rest
}) {
  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey ||
      rest.target === '_blank'
    ) {
      return;
    }

    if (!navigate || typeof to !== 'string' || !to.startsWith('/')) {
      return;
    }

    e.preventDefault();
    navigate(to);
  };

  return (
    <a
      href={to}
      onClick={handleClick}
      aria-current={current ? 'page' : undefined}
      className={className}
      {...rest}
    >
      {children}
    </a>
  );
}
