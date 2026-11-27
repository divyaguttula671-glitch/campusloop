import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Heart, Leaf, Mail } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg text-white">
                Campus<span className="text-emerald-400">Loop</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              "Share more. Waste less." Connecting college peers to borrow, exchange, and donate academic resources with confidence.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-lg w-fit">
              <Leaf className="w-3.5 h-3.5" />
              <span>Sustainable Campus Initiative</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Categories
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/resources?category=Books" className="hover:text-emerald-400 transition">
                  Academic Textbooks
                </Link>
              </li>
              <li>
                <Link to="/resources?category=Notes" className="hover:text-emerald-400 transition">
                  Handwritten Notes & Papers
                </Link>
              </li>
              <li>
                <Link to="/resources?category=Electronics" className="hover:text-emerald-400 transition">
                  Scientific Calculators
                </Link>
              </li>
              <li>
                <Link to="/resources?category=Stationery" className="hover:text-emerald-400 transition">
                  Drawing Instruments & Mini Drafters
                </Link>
              </li>
              <li>
                <Link to="/resources?category=Lab Equipment" className="hover:text-emerald-400 transition">
                  Arduino, Kits & Lab Equipment
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/resources" className="hover:text-emerald-400 transition">
                  Explore All Resources
                </Link>
              </li>
              <li>
                <Link to="/resources/new" className="hover:text-emerald-400 transition">
                  List Your Resource
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-emerald-400 transition">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-emerald-400 transition">
                  How CampusLoop Works
                </a>
              </li>
              <li>
                <a href="/#guidelines" className="hover:text-emerald-400 transition">
                  Responsible Sharing Guidelines
                </a>
              </li>
            </ul>
          </div>

          {/* Student Trust & Safety */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Trust & Safety
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              CampusLoop encourages on-campus public meetups (libraries, student centers) and verified student email accounts.
            </p>
            <div className="text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>support@campusloop.edu</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} CampusLoop. Built with pride for student communities.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Verified Student Network</span>
            <span>•</span>
            <span>Zero Platform Fees</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
