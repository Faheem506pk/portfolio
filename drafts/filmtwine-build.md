---
status: DRAFT, not published. Review facts and tone before posting.
title: I Built a Movie Suggestion Site With No AI API. Here Is What Broke.
suggested_tags: nextjs, typescript, seo, webdev, tmdb
links: https://filmtwine.vercel.app , https://github.com/Faheem506pk/filmtwine
---

# I Built a Movie Suggestion Site With No AI API. Here Is What Broke.

I wanted a movie site that answers a sentence, not a filter form. You type "cozy movie for a rainy night" or "best 90s action comedy" and it shows films with a reason for each one. The obvious way is an AI API. I did not want a paid key, a monthly bill and a server that stops working when the key runs out. So I wrote the matching with plain rules and let the movie database do the heavy lifting.

The site is called Filmtwine. It is a Next.js app that uses the TMDB API for data. I built it with an AI coding agent (Claude Code), and I reviewed and tested what it wrote. Here are the four things that broke, because those taught me more than the parts that worked first time.

## 1. Direct links returned 404

I first built it as a Vite single-page app. Opening the home page worked. Opening `/movies` or a movie page directly gave a 404 on Vercel, because the server looked for a real file at that path. One small `vercel.json` rewrite fixed it, but it also showed me the real problem: a client-only app gives search engines almost nothing to read. That is why I moved the whole site to Next.js, so every movie page is rendered on the server with its own title, description and structured data.

## 2. Stacked filters returned zero movies

The suggestion engine turns a sentence into a TMDB discover query. "Best 90s action comedy" became: rating above 7.5, at least 800 votes, genres action and comedy, released between 1990 and 1999. TMDB answered with an empty list, and my code quietly fell back to a popular list. The page looked fine and was wrong.

The fix was to loosen one rule at a time when a query returns fewer than six films: drop the keyword, then allow either genre, then relax the rating and vote count. After that, the same sentence returned real 90s films like Pulp Fiction and Forrest Gump. The lesson I took: a silent fallback hides bugs. I only found this because I printed the results for seven test sentences instead of trusting that the page loaded.

## 3. A Zustand selector crashed a page

I saved the watchlist in IndexedDB through Zustand. On the "For You" page I wrote a selector that returned a new array on every call. Zustand 5 treats that as a changing value, re-renders forever, and React showed "Something went wrong". The screenshot caught it, not the build, because the build passed. The fix was to select each list on its own and combine them with `useMemo`.

## 4. The API key lived in the browser

The old version read the key from a `VITE_` variable, which Vite puts into the browser bundle. Anyone could open the network tab and copy it. In the new version the key is only read on the server. The browser calls my own `/api/search` route, and that route calls TMDB.

## What I would do next time

Print real output for a handful of test inputs before calling a feature done. Check pages with a screenshot, not only a green build. Keep secrets out of any variable the browser can read.

Code and live site: [github.com/Faheem506pk/filmtwine](https://github.com/Faheem506pk/filmtwine), [filmtwine.vercel.app](https://filmtwine.vercel.app). Movie data and images come from TMDB.
