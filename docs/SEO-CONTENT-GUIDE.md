# SEO and content guide

For the content team and whoever launches the site. Target keywords below are suggestions and have **not** been validated against search data: confirm them in Google Search Console after launch.

## Why Lighthouse SEO shows 69 today

The only failing check is "Page is blocked from indexing". That is deliberate: `ALLOW_INDEXING` is off, so every page sends `noindex` and `robots.txt` disallows `/`. With indexing on, the home, a service page, a blog post and the contact page all score 100.

## Launch checklist

1. Content approved by the owner (see below).
2. Domain points at the new site. Canonicals already say `https://supremefacility.com`, so do not enable indexing on a different domain.
3. In Vercel, set `ALLOW_INDEXING=true` for the **Production** environment only, then redeploy. Preview deployments never index, even if the variable is set.
4. Create the property in Google Search Console and Bing Webmaster Tools. Put the tokens in `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` (token only), redeploy, then verify.
5. Submit `https://supremefacility.com/sitemap.xml` in both.
6. Check redirects: every old URL from the WordPress site must land on its new page with a permanent redirect. Old blog posts are listed in `next.config.ts` (`blogRedirects`). Send the full old URL list (the old sitemap or a crawl) and anything else that moved gets added.
7. Pick one of `www` / non-`www`, and make the other redirect to it at the domain level.
8. Run `npm run seo:audit` against the production build (`ALLOW_INDEXING=true`). It must report no errors.

## Checklist for every page

- **Title**: 60 characters or fewer, main topic first. The site adds " | Supreme Facility Management" itself, so write only the topic part, around 30 characters. Blog posts can set `seoTitle` in `src/content/blogs.ts` when the headline is long.
- **Description**: 120 to 155 characters, one sentence that says what the page offers and for whom. Different on every page.
- **One H1** per page, naming the topic in plain words.
- **300+ words** of real content on service and sector pages. 600+ for blog posts.
- **3 to 6 FAQs** on each service page, phrased as people ask them ("What is integrated facility management?"). Answer in the first sentence, then add detail. FAQ markup is generated from the FAQs automatically.
- **Internal links**: link to related services and the contact page from the body text, with descriptive link text (not "click here").
- **Images**: meaningful alt text for informative images; empty alt only for decoration.
- **Facts**: figures (clients, states, fleet, meals per day) must be the same everywhere and match what the owner approves. The old demo site said "150+ clients" while this site says "175+": decide one number.

## Blog posts

Each post needs a real author or "Supreme Facility Management" byline, a publish date, 600+ words, subheadings (H2) that read as questions or clear topics, and a short summary. Today's posts are about 100 to 160 words and will rank poorly until replaced.

## Answer-engine (AEO) tips

AI answers quote pages that state a fact plainly and early.

- Open each section with a direct answer, then the detail.
- Use question-style H2s and FAQs.
- Keep company facts consistent: name, founding year (1983), address, phone, email. The site publishes these as Organization data once for all pages.
- `/llms.txt` summarises the site for AI tools. It is generated from the page content, so it stays current.
- Get listed and described consistently elsewhere (LinkedIn, Google Business Profile, directories). Search and AI systems cross-check these.

## Tools

- `npm run seo:audit` checks every URL in the sitemap: title, description, H1, canonical, social image, JSON-LD, alt attributes and word count. Run it after `ALLOW_INDEXING=true npm run build` and `npx next start -p 3055`.
- Google Rich Results Test and Search Console's Page Indexing report, after launch.
