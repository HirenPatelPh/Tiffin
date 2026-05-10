import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="text-center py-20">
      <div className="text-6xl mb-4">🍱</div>
      <h1 className="text-3xl font-display font-bold mb-2">Page not found</h1>
      <p className="text-ink/60 mb-6">The dish you were looking for isn’t on the menu.</p>
      <Link to="/" className="btn-primary inline-flex">Back to Home</Link>
    </div>
  );
}
