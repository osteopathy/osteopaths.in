import { Link, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PublicArticleBody } from "./public-article-body";
import { publicArticleByIdQueryOptions, publicArticlesQueryOptions } from "./public-articles";

const pageClass = "min-h-screen bg-[#f5f7ef] text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8]";
const mutedClass = "text-[#4f6d63] dark:text-[#b9d0c5]";

function Cover({ src, alt, title }: { src: string | null; alt: string | null; title: string }) {
	if (!src) return <div className="grid aspect-[16/8] place-items-center rounded-[2rem] bg-[#d9e879] text-sm font-black uppercase tracking-[0.16em]">Practice note</div>;
	return <img src={src} alt={alt?.trim() || `${title} cover`} className="aspect-[16/8] w-full rounded-[2rem] object-cover" />;
}

function Header({ username }: { username?: string }) {
	return <header className="mx-auto flex max-w-5xl items-center justify-between border-b border-[#193b35]/15 px-5 py-5 dark:border-white/15 sm:px-8">
		{username ? <Link to="/$service" params={{ service: username }} className="text-sm font-black uppercase tracking-[0.14em] text-[#2f8068] no-underline">← Back to profile</Link> : <div className="h-4 w-20" />}
		<span className="text-xs font-bold uppercase tracking-[0.18em] opacity-70">Journal</span>
	</header>;
}

export function PublicArticleListPage({ username: usernameOverride }: { username?: string } = {}) {
	const { username: routeUsername } = useParams({ strict: false });
	const username = usernameOverride ?? routeUsername;
	const query = useQuery(publicArticlesQueryOptions(username ?? ""));
	if (query.isLoading) return <main className={pageClass}><Header username={username ?? ""} /><p className="mx-auto max-w-5xl px-5 py-16 text-sm" role="status">Loading articles...</p></main>;
	if (query.error) return <main className={pageClass}><Header username={username ?? ""} /><p className="mx-auto max-w-5xl px-5 py-16 text-sm text-red-700" role="alert">We couldn't load this journal right now.</p></main>;
	const page = query.data;
	if (!page) return <main className={pageClass}><Header username={username ?? ""} /><div className="mx-auto max-w-3xl px-5 py-16"><h1 className="font-[Georgia,serif] text-5xl">Journal not found.</h1><p className={`mt-3 ${mutedClass}`}>This journal may be private or unavailable.</p><Link to="/$service" params={{ service: username ?? "" }} className="mt-8 inline-flex min-h-11 items-center font-bold text-[#2f8068] underline underline-offset-4">Return to public profile</Link></div></main>;
	const articles = page.articles;
	return <main className={pageClass}><Header username={username ?? ""} /><div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-20">
		<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">Notes from the practice</p>
		<h1 className="mt-4 max-w-3xl font-[Georgia,serif] text-6xl leading-[0.95] tracking-[-0.04em] sm:text-8xl">A journal for the space between visits.</h1>
		{!articles.length ? <div className="mt-12 rounded-[2rem] border border-[#193b35]/15 bg-white/50 p-8 dark:border-white/15 dark:bg-white/5"><p className="font-black">No published articles yet.</p><p className={`mt-2 text-sm ${mutedClass}`}>Check back soon for thoughtful notes from this practice.</p></div> : <div className="mt-12 grid gap-5 md:grid-cols-2">{articles.map((article) => <Link key={article.id} to="/articles/$articleId" params={{ articleId: article.id }} className="group rounded-[1.5rem] border border-[#193b35]/15 bg-white/50 p-4 no-underline transition-transform hover:-translate-y-1 dark:border-white/15 dark:bg-white/5"><Cover src={article.coverImage} alt={article.coverImageAlt} title={article.title} /><div className="p-3"><p className="text-xs font-black uppercase tracking-[0.14em] text-[#2f8068]">{article.readingTimeMinutes ? `${article.readingTimeMinutes} min read` : "Practice note"}</p><h2 className="mt-3 text-2xl font-black leading-tight group-hover:underline">{article.title}</h2><p className={`mt-3 text-sm leading-7 ${mutedClass}`}>{article.excerpt}</p></div></Link>)}</div>}
	</div></main>;
}

export function PublicArticleDetailPage() {
	const { articleId, username } = useParams({ strict: false });
	const query = useQuery(publicArticleByIdQueryOptions(articleId ?? ""));
	if (query.isLoading) return <main className={pageClass}><Header username={username ?? ""} /><p className="mx-auto max-w-3xl px-5 py-16 text-sm" role="status">Loading article...</p></main>;
	if (query.error) return <main className={pageClass}><Header username={username ?? ""} /><p className="mx-auto max-w-3xl px-5 py-16 text-sm text-red-700" role="alert">We couldn't load this article right now.</p></main>;
	const article = query.data;
	if (!article) return <main className={pageClass}><Header username={username ?? ""} /><div className="mx-auto max-w-3xl px-5 py-16"><h1 className="font-[Georgia,serif] text-5xl">Article not found.</h1><p className={`mt-3 ${mutedClass}`}>This article may have been unpublished or moved.</p>{username ? <Link to="/$service/articles" params={{ service: username }} className="mt-8 inline-flex min-h-11 items-center font-bold text-[#2f8068] underline underline-offset-4">View all articles</Link> : null}</div></main>;
	const date = article.publishedAt ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(article.publishedAt)) : null;
	return <main className={pageClass}><Header username={article.provider.username} /><article className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
		<div className="mx-auto max-w-3xl"><p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">Practice journal</p><h1 className="mt-5 font-[Georgia,serif] text-5xl leading-[0.98] tracking-[-0.04em] sm:text-7xl">{article.title}</h1><p className={`mt-6 text-xl leading-8 ${mutedClass}`}>{article.excerpt}</p><div className={`mt-6 flex flex-wrap items-center gap-3 text-sm ${mutedClass}`}><Link to="/$service" params={{ service: article.provider.username }} className="font-bold text-[#2f8068] underline underline-offset-4">{article.provider.displayName}</Link>{date ? <><span aria-hidden="true">·</span><time>{date}</time></> : null}{article.readingTimeMinutes ? <><span aria-hidden="true">·</span><span>{article.readingTimeMinutes} min read</span></> : null}</div></div>
		<div className="mt-10"><Cover src={article.coverImage} alt={article.coverImageAlt} title={article.title} /></div>
		<div className="mx-auto mt-12 max-w-3xl"><PublicArticleBody content={article.content} contentType={article.contentType} /></div>
		{article.contributors.length ? <section className="mx-auto mt-14 max-w-3xl border-t border-[#193b35]/15 pt-7 dark:border-white/15"><p className="text-xs font-black uppercase tracking-[0.16em] text-[#2f8068]">Contributors</p><div className="mt-4 flex flex-wrap gap-3">{article.contributors.map((contributor) => <Link key={contributor.id} to="/$service" params={{ service: contributor.username }} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#193b35]/15 px-4 py-2 text-sm font-bold no-underline dark:border-white/15"><span>{contributor.displayName}</span><span className={`text-xs font-normal ${mutedClass}`}>{contributor.role}</span></Link>)}</div></section> : null}
		{article.related.length ? <section className="mx-auto mt-16 max-w-5xl border-t border-[#193b35]/15 pt-10 dark:border-white/15"><div className="flex items-end justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[0.16em] text-[#2f8068]">Keep reading</p><h2 className="mt-2 font-[Georgia,serif] text-4xl">More from the practice</h2></div><Link to="/$service/articles" params={{ service: article.provider.username }} className="text-sm font-bold text-[#2f8068] underline underline-offset-4">All articles</Link></div><div className="mt-7 grid gap-4 md:grid-cols-3">{article.related.map((related) => <Link key={related.id} to="/articles/$articleId" params={{ articleId: related.id }} className="rounded-[1.25rem] border border-[#193b35]/15 p-4 no-underline dark:border-white/15"><p className="text-xs font-black uppercase tracking-[0.12em] text-[#2f8068]">Practice note</p><h3 className="mt-3 font-black leading-tight">{related.title}</h3><p className={`mt-2 text-sm leading-6 ${mutedClass}`}>{related.excerpt}</p></Link>)}</div></section> : null}
	</article></main>;
}
