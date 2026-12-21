export default function Loading() {
  return (
    <div className="wrap grid animate-pulse grid-cols-2 gap-4 py-10 md:grid-cols-4" aria-label="Loading sarees">
      {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[3/4] rounded-md bg-sand" />)}
    </div>
  );
}
