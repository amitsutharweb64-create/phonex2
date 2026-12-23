export default function PageHeader({ title, children }) {
  return (
    <div className="bg-studio">
      <div className="wrap py-10 sm:py-14">
        <h1 className="text-3xl sm:text-5xl">{title}</h1>
        {children && (
          <div className="mt-3 max-w-2xl text-lg text-muted">{children}</div>
        )}
      </div>
    </div>
  );
}
