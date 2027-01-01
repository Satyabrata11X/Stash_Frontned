import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  FolderKanban,
  Search,
  Star,
  Share2,
  ShieldCheck,
  Check,
  Copy,
  Layers,
  Tag,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { InstallAppButton, PWABanners } from '../../components/common/PWABanners';

const FEATURES = [
  {
    icon: Code2,
    title: 'Code Snippet Management',
    description:
      'Store reusable source code, CLI commands, and technical notes with syntax highlighting powered by Monaco Editor and JetBrains Mono.',
  },
  {
    icon: FolderKanban,
    title: 'Smart Organization',
    description:
      'Group knowledge into custom categories and multi-tag hierarchies so every pattern and fix stays structured as your library grows.',
  },
  {
    icon: Search,
    title: 'Powerful Search',
    description:
      'Filter across titles, descriptions, notes, and code content by language, category, or tag with fast server-side pagination.',
  },
  {
    icon: Star,
    title: 'Favorites',
    description:
      'Pin your highest-leverage snippets to a dedicated favorites shelf for instant retrieval during coding and debugging.',
  },
  {
    icon: Share2,
    title: 'Secure Sharing',
    description:
      'Share snippets directly with registered teammates by email with explicit VIEW or EDIT permissions enforced by the backend.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Save what works',
    description:
      'Capture reusable functions, SQL queries, configs, and troubleshooting notes in a structured snippet editor.',
  },
  {
    step: '02',
    title: 'Organize with context',
    description:
      'Assign categories, attach tags, and record practical notes so future-you understands why the snippet matters.',
  },
  {
    step: '03',
    title: 'Search & reuse instantly',
    description:
      'Query your private knowledge base in milliseconds, copy with one click, or share securely with your team.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <PWABanners />

      {/* Public Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="focus:outline-none">
            <BrandLogo size="md" />
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Landing navigation">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-[#0F172A]"
            >
              Features
            </a>
            <a
              href="#preview"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-[#0F172A]"
            >
              Workspace
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-[#0F172A]"
            >
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <InstallAppButton className="hidden sm:inline-flex" />
            <Link
              to="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F766E]"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A7F3E9] bg-[#CCFBF1]/50 px-3.5 py-1 text-xs font-semibold text-[#0F766E]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Save. Organize. Search. Reuse.
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl">
              Your Developer Knowledge,{' '}
              <span className="text-[#0D9488]">Organized.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              STASH gives developers a dedicated, searchable workspace to capture reusable code
              snippets, structure them with categories and tags, favorite essentials, and share
              solutions with granular VIEW or EDIT permissions.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0F766E] sm:w-auto"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0D9488] hover:text-[#0F766E] sm:w-auto"
              >
                Login
              </Link>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Private by default &middot; JWT-secured REST API &middot; Installable PWA
            </p>
          </div>
        </div>
      </section>

      {/* Product Preview Section */}
      <section id="preview" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
          {/* Mock window bar */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-[#F8FAFC] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-slate-300" />
              <span className="h-3 w-3 rounded-full bg-slate-300" />
              <span className="h-3 w-3 rounded-full bg-slate-300" />
              <span className="ml-3 rounded-md bg-white px-2.5 py-0.5 font-mono text-[11px] text-slate-500 border border-slate-200">
                STASH Workspace &mdash; Preview
              </span>
            </div>
            <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
              Java &middot; Spring Boot
            </span>
          </div>

          <div className="grid lg:grid-cols-12">
            {/* Sidebar preview */}
            <div className="hidden border-r border-slate-200 bg-white p-4 lg:col-span-3 lg:block">
              <div className="mb-4 px-2">
                <BrandLogo size="sm" />
              </div>
              <div className="space-y-1 text-sm">
                {[
                  { label: 'Dashboard', active: false },
                  { label: 'All Snippets', active: true },
                  { label: 'Categories', active: false },
                  { label: 'Tags', active: false },
                  { label: 'Favorites', active: false },
                  { label: 'Shared with Me', active: false },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg px-3 py-2 font-medium ${
                      item.active
                        ? 'bg-[#CCFBF1]/70 text-[#0F766E]'
                        : 'text-slate-600'
                    }`}
                  >
                    {item.label}
                  </div>
                ))}
              </div>
              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="px-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Categories
                </p>
                <div className="mt-2 space-y-1.5 px-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-[#0D9488]" />
                    Backend Security
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-[#0D9488]" />
                    PostgreSQL Queries
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-[#0D9488]" />
                    React Patterns
                  </div>
                </div>
              </div>
            </div>

            {/* Snippet editor preview */}
            <div className="p-5 sm:p-7 lg:col-span-9">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A]">
                    Spring Security Stateless JWT Chain
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Reusable filter chain configuration for stateless REST APIs with bearer auth.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-[#A7F3E9] bg-[#CCFBF1]/60 px-2.5 py-1 text-xs font-semibold text-[#0F766E]">
                    <Share2 className="h-3.5 w-3.5" />
                    Share
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-medium text-orange-700">
                  Java
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  <FolderKanban className="h-3 w-3 text-[#0D9488]" />
                  Backend Security
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#CCFBF1]/60 px-2 py-0.5 text-[11px] font-medium text-[#0F766E]">
                  <Tag className="h-3 w-3" />
                  jwt
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#CCFBF1]/60 px-2 py-0.5 text-[11px] font-medium text-[#0F766E]">
                  <Tag className="h-3 w-3" />
                  spring-security
                </span>
              </div>

              <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5">
                <pre className="m-0 font-mono text-xs leading-6 text-slate-800 sm:text-[13px]">
                  <code>{`@Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    return http
        .csrf(csrf -> csrf.disable())
        .sessionManagement(sm -> sm
            .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/v1/users/login", "/api/v1/users/register").permitAll()
            .anyRequest().authenticated())
        .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
        .build();
}`}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Built for everyday engineering work
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Everything you need to keep technical knowledge structured, fast to retrieve, and
              safe to share across projects.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 transition-colors hover:border-[#5EEAD4] hover:bg-white"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0D9488]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
            ))}

            <div className="flex flex-col justify-between rounded-xl border border-[#A7F3E9] bg-[#CCFBF1]/35 p-6">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  Installable Progressive Web App
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Launch STASH in standalone mode on desktop or mobile. Authenticated API data is
                  never cached in shared service worker storage.
                </p>
              </div>
              <ul className="mt-4 space-y-1.5 text-xs font-medium text-[#0F766E]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5" />
                  Standalone window mode
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5" />
                  Offline fallback shell
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How STASH Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">How STASH works</h2>
          <p className="mt-3 text-base text-slate-600">
            Three straightforward steps to turn scattered notes into a reliable engineering library.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <span className="font-mono text-sm font-semibold text-[#0D9488]">
                {item.step}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-[#0F172A]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#A7F3E9] bg-[#0F172A] px-6 py-12 text-center sm:px-12 sm:py-16">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Stop rewriting solutions you already solved.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Create your free STASH account and start organizing your code snippets, notes, and
            shared engineering knowledge in one focused workspace.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#5EEAD4] sm:w-auto"
            >
              Create Account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-slate-500 hover:bg-slate-800 sm:w-auto"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span className="text-xs text-slate-500">Save. Organize. Search. Reuse.</span>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-slate-500">
            <Link to="/login" className="hover:text-[#0D9488]">
              Login
            </Link>
            <Link to="/register" className="hover:text-[#0D9488]">
              Register
            </Link>
            <span>&copy; {new Date().getFullYear()} STASH</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
