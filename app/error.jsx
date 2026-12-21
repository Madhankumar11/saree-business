'use client';
export default function ErrorPage({ reset }) {
  return (
    <div className="grid min-h-[60vh] place-items-center p-8 text-center">
      <div><h1 className="text-4xl text-plum">Something went wrong</h1><p className="mt-3 text-muted">Please try again in a moment.</p><button onClick={reset} className="btn btn-primary mt-6">Try again</button></div>
    </div>
  );
}
