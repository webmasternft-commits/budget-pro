import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gray-950 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3 md:items-center">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                <span className="text-xs font-bold text-white">B</span>
              </div>
              <span className="text-xl font-bold text-white">
                Budget<span className="text-blue-400">Pro</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-gray-500 text-center md:text-left">
              L'outil de pilotage financier des freelances français.
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm">
            <Link
              to="/blog"
              className="text-gray-400 transition-colors duration-200 hover:text-white"
            >
              Blog
            </Link>
            <Link
              to="/demo"
              className="text-gray-400 transition-colors duration-200 hover:text-white"
            >
              Démo
            </Link>
            <a
              href="#"
              className="text-gray-400 transition-colors duration-200 hover:text-white"
            >
              Mentions légales
            </a>
            <a
              href="#"
              className="text-gray-400 transition-colors duration-200 hover:text-white"
            >
              CGV
            </a>
            <a
              href="#"
              className="text-gray-400 transition-colors duration-200 hover:text-white"
            >
              Confidentialité
            </a>
            <a
              href="#"
              className="text-gray-400 transition-colors duration-200 hover:text-white"
            >
              Contact
            </a>
          </nav>

          {/* Copyright */}
          <p className="text-center text-sm text-gray-600 md:text-right">
            © 2026 BudgetPro. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}