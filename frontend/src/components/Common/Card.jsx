export default function Card({ children, className = '', hover = false, as: Tag = 'div', ...props }) {
  return (
    <Tag
      className={`rounded-2xl border border-line/80 bg-white/90 shadow-soft backdrop-blur-sm dark:border-dark-border dark:bg-dark-card/90
        ${hover ? 'transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/70 hover:shadow-lg hover:shadow-primary/15 dark:hover:border-secondary/50' : ''}
        ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
