---
type: grilling
blocked_by: [02]
claimed_by:
---
# Defining safe legacy-body and invalid-Tiptap fallbacks

## Question

How should legacy Markdown and HTML bodies be rendered safely, and what
read-only fallback should appear when stored Tiptap JSON is invalid or cannot
be rendered?

## Done when

The spec identifies the trusted sanitizer/parser boundary for legacy Markdown
and HTML, rejects unsafe markup and links, and defines a deterministic
non-crashing fallback for invalid Tiptap content.

## Answer

