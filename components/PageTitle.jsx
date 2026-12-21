export default function PageTitle({ title, children }) {
  return (
    <div className="wrap py-10">
      <h1 className="rise mb-8 text-center text-5xl text-plum">{title}</h1>
      {children}
    </div>
  );
}
