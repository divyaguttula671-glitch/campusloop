import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  BookOpen,
  FileText,
  Cpu,
  PenTool,
  Wrench,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  PiggyBank,
  Recycle,
  Users,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import ResourceCard from '../components/ResourceCard';
import SkeletonCard from '../components/SkeletonCard';

const CATEGORIES = [
  { name: 'Books', icon: BookOpen, desc: 'Textbooks & Guides', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { name: 'Notes', icon: FileText, desc: 'Lecture Notes & Cheat Sheets', color: 'bg-teal-50 text-teal-700 border-teal-200' },
  { name: 'Electronics', icon: Cpu, desc: 'Scientific Calculators & Parts', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { name: 'Stationery', icon: PenTool, desc: 'Drafters & Drawing Boxes', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { name: 'Lab Equipment', icon: Wrench, desc: 'Arduino, Meters & Sensors', color: 'bg-purple-50 text-purple-700 border-purple-200' },
];

export const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [recentResources, setRecentResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        setLoading(true);
        const res = await api.get('/resources?limit=6&sort=newest');
        if (res.success) {
          setRecentResources(res.resources || []);
        }
      } catch (err) {
        console.error('Failed to load recent resources:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/resources?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/resources');
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/80 via-white to-slate-50 py-16 md:py-24 border-b border-emerald-100/60">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-emerald-200/30 blur-3xl" />
          <div className="absolute top-1/2 -left-32 w-80 h-80 rounded-full bg-teal-200/20 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-xs font-semibold mb-6 animate-fadeIn">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>The Peer-to-Peer Campus Resource Network</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            Share more. <span className="text-emerald-600">Waste less.</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Borrow textbooks, swap scientific calculators, donate study notes, and share lab tools with fellow students right on your campus.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 max-w-2xl mx-auto flex items-center bg-white p-2 rounded-2xl shadow-card border border-slate-200/80 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all"
          >
            <div className="pl-3 text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Search by textbook, calculator, drafter, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 bg-transparent outline-none"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl transition shadow-sm"
            >
              Search
            </button>
          </form>

          {/* CTA Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/resources"
              className="px-5 py-2.5 rounded-xl font-semibold text-xs text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition flex items-center gap-2"
            >
              Explore All Resources
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/resources/new"
              className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition"
            >
              + List a Resource
            </Link>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES BROWSE */}
      <section className="py-12 bg-white border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Browse by Academic Category
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Find exactly what you need for this semester's coursework
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {CATEGORIES.map((cat) => {
              const IconComponent = cat.icon;
              return (
                <Link
                  key={cat.name}
                  to={`/resources?category=${encodeURIComponent(cat.name)}`}
                  className={`p-4 rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-card text-center flex flex-col items-center justify-center gap-2 group ${cat.color}`}
                >
                  <div className="p-3 rounded-xl bg-white/80 shadow-xs group-hover:scale-110 transition-transform">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{cat.name}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">{cat.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. RECENTLY ADDED RESOURCES (FROM DB) */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                Fresh on Campus
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Recently Added Resources
              </h2>
            </div>
            <Link
              to="/resources"
              className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 group"
            >
              View all resources
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : recentResources.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentResources.map((resource) => (
                <ResourceCard key={resource._id} resource={resource} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-800">No resources published yet</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Be the first in your college to list an educational item!
              </p>
              <Link
                to="/resources/new"
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
              >
                List a Resource
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="py-16 bg-white border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Simple 3-Step Flow
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              How CampusLoop Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Designed specifically for fast, trustworthy exchange between college peers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-extrabold text-sm flex items-center justify-center mb-4 shadow-sm">
                1
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">
                Discover or List
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Search for textbooks, instruments, or kits. Or take two minutes to photograph and publish items you don't use anymore.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-extrabold text-sm flex items-center justify-center mb-4 shadow-sm">
                2
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">
                Request & Connect
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Send a borrow or exchange request with your desired duration. The owner receives instant in-app alerts and approves it.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-extrabold text-sm flex items-center justify-center mb-4 shadow-sm">
                3
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">
                Meet & Return Safely
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Meet at the campus library or student center. Mark items as returned or completed once the exchange concludes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BENEFITS */}
      <section className="py-16 bg-slate-50 border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Why Students Choose CampusLoop
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle flex items-start gap-4">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
                <PiggyBank className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Save Significant Money
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Avoid paying steep textbook prices and one-off lab equipment fees for courses that only last a single semester.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle flex items-start gap-4">
              <div className="p-3 rounded-xl bg-teal-50 text-teal-700 shrink-0">
                <Recycle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Reduce Waste & Paper
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Circulate study materials and instruments among juniors rather than letting them gather dust on dorm shelves.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle flex items-start gap-4">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-700 shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Peer Mentorship & Ties
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Connect across academic branches and years. Seniors pass down crucial insights along with their lecture notes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. GUIDELINES */}
      <section id="guidelines" className="py-16 bg-white border-t border-slate-200/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-emerald-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800 text-emerald-300 text-xs font-semibold mb-4">
                <ShieldCheck className="w-4 h-4" />
                Community Code of Honor
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-4">
                Responsible Sharing Guidelines
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-emerald-100">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Always arrange meetups in well-lit public campus spaces like the Central Library or Student Cafeteria.</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Respect agreed return dates. If you need an extension, inform the owner promptly through the platform.</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Treat borrowed items like your own. Do not highlight or mark pages unless permitted by the owner.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
