import type { JSONContent } from "@tiptap/core";
import type { ReactNode } from "react";

function inlineText(node: JSONContent): string {
	return node.text ?? (node.content ?? []).map(inlineText).join("");
}

function renderNode(node: JSONContent, key: string): ReactNode {
	const children = (node.content ?? []).map((child, index) => renderNode(child, `${key}-${index}`));
	if (node.type === "text") {
		let content: ReactNode = node.text ?? "";
		for (const mark of node.marks ?? []) {
			if (mark.type === "bold") content = <strong key={`${key}-bold`}>{content}</strong>;
			if (mark.type === "italic") content = <em key={`${key}-italic`}>{content}</em>;
			if (mark.type === "code") content = <code key={`${key}-code`}>{content}</code>;
			if (mark.type === "link" && typeof mark.attrs?.href === "string" && /^https?:\/\//i.test(mark.attrs.href)) {
				content = <a key={`${key}-link`} href={mark.attrs.href} target="_blank" rel="noopener noreferrer">{content}</a>;
			}
		}
		return content;
	}
	if (node.type === "heading") {
		const level = Math.min(Math.max(Number(node.attrs?.level) || 2, 2), 4);
		const Heading = `h${level}` as keyof JSX.IntrinsicElements;
		return <Heading key={key}>{children}</Heading>;
	}
	if (node.type === "paragraph") return <p key={key}>{children}</p>;
	if (node.type === "blockquote") return <blockquote key={key}>{children}</blockquote>;
	if (node.type === "bulletList") return <ul key={key}>{children}</ul>;
	if (node.type === "orderedList") return <ol key={key}>{children}</ol>;
	if (node.type === "listItem") return <li key={key}>{children}</li>;
	if (node.type === "horizontalRule") return <hr key={key} />;
	if (node.type === "hardBreak") return <br key={key} />;
	if (node.type === "codeBlock") return <pre key={key}><code>{inlineText(node)}</code></pre>;
	if (node.type === "image" && typeof node.attrs?.src === "string" && /^https?:\/\//i.test(node.attrs.src)) {
		return <img key={key} src={node.attrs.src} alt={typeof node.attrs.alt === "string" ? node.attrs.alt : ""} loading="lazy" />;
	}
	return <>{children}</>;
}

function markdownFallback(content: string): ReactNode[] {
	return content.split(/\r?\n/).reduce<ReactNode[]>((blocks, line, index) => {
		if (!line.trim()) return blocks;
		const heading = /^(#{1,4})\s+(.*)$/.exec(line);
		if (heading) {
			const Heading = `h${heading[1].length + 1}` as keyof JSX.IntrinsicElements;
			blocks.push(<Heading key={index}>{heading[2]}</Heading>);
		} else if (/^[-*]\s+/.test(line)) {
			blocks.push(<p key={index}>• {line.replace(/^[-*]\s+/, "")}</p>);
		} else {
			blocks.push(<p key={index}>{line}</p>);
		}
		return blocks;
	}, []);
}

export function PublicArticleBody({ content, contentType }: { content: string; contentType: "markdown" | "html" | "json" }) {
	if (contentType === "json") {
		try {
			const document = JSON.parse(content) as JSONContent;
			if (document?.type === "doc") return <div className="article-body">{(document.content ?? []).map((node, index) => renderNode(node, String(index)))}</div>;
		} catch { /* use deterministic fallback below */ }
	}
	const text = contentType === "html" ? content.replace(/<[^>]*>/g, "") : content;
	return <div className="article-body">{markdownFallback(text)}</div>;
}
