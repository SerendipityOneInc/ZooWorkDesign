# Optional zoowork.ai routes

The domain owner can enable these [Cloudflare Worker routes](https://developers.cloudflare.com/workers/configuration/routing/routes/) after the first isolated main deployment. No Pages custom domain or DNS change is needed for an existing proxied zone. This worker runs on the product origin, so review the site code and the two route bindings before enabling it.

1. Confirm `delivery.event` is `push`, `previewLayout` is `1` and the expected main commit appears in the [Pages metadata](https://serendipityoneinc.github.io/ZooWorkDesign/preview-version.json).
2. From this directory, run `wrangler deploy --dry-run`. Check for conflicting Workers or redirect rules. Only the exact project root and its subtree should use this worker. Leave the main app and language routes intact.
3. After domain-owner approval, run `wrangler deploy` in the intended zone. The worker reads from the fixed Pages origin. Later site releases follow main automatically. No Cloudflare credentials belong in the repository.
4. Open and refresh `/ZooWorkDesign/get-started` and `/ZooWorkDesign/components`. Check the installation guide and Purpose respectively, language switching, images and a component deep link. Check that `/ZooWorkDesign/pr/1/` returns 404 and that unrelated product routes still work.
5. To roll back, remove only the two routes for this worker. The existing Pages links and PR review URLs continue to work.

The worker accepts only GET and HEAD. It never forwards browser credentials or query strings. The site itself can read language and view parameters in the browser. PR content stays on the GitHub Pages origin.
