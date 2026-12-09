import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">About Lendora</h1>
      <p className="text-slate-600 leading-relaxed">
        Lendora is a peer-to-peer rental marketplace built on the PERN stack (PostgreSQL, Express,
        React, Node.js). We connect gear owners with community members who need cameras, tools,
        event equipment, and outdoor gear for flexible date ranges — without paying retail prices.
      </p>
      <Link to="/browse">
        <Button>Explore Marketplace</Button>
      </Link>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">Contact & Support</h1>
      <p className="text-slate-600 leading-relaxed">
        Have a question about a booking, listing verification, or marketplace dispute? Reach our
        community support team at <span className="font-semibold text-slate-900">support@lendora.test</span>.
      </p>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center">
      <span className="text-6xl font-black text-[#7DCF00]">404</span>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500 max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="mt-6">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
}
