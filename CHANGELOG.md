# web

## 0.2.2

### Patch Changes

- [#88](https://github.com/tupe12334/fideslayer/pull/88) [`52dd0fe`](https://github.com/tupe12334/fideslayer/commit/52dd0fe3b471f6b625d13b1f8fe4bbcc9116bf65) Thanks [@tupe12334](https://github.com/tupe12334)! - Move the web app onto React Router with app-folder route modules.

- [#85](https://github.com/tupe12334/fideslayer/pull/85) [`1c3a442`](https://github.com/tupe12334/fideslayer/commit/1c3a442918cf2a479c1f8089e93057f3ffc461a1) Thanks [@tupe12334](https://github.com/tupe12334)! - Make Run artifact evidence review-first with concise artifact cards, primary screenshot proof, and collapsed debug manifest details.

- [#87](https://github.com/tupe12334/fideslayer/pull/87) [`092b606`](https://github.com/tupe12334/fideslayer/commit/092b6060c7f998e0b169288ad05492ad220d8625) Thanks [@tupe12334](https://github.com/tupe12334)! - Move Schedules management out of the runs sidebar and onto its own `/schedules` page.

## 0.2.1

### Patch Changes

- [#81](https://github.com/tupe12334/fideslayer/pull/81) [`d47e795`](https://github.com/tupe12334/fideslayer/commit/d47e7956e9786fc5635fa6243f1ce5c3f0b8996e) Thanks [@tupe12334](https://github.com/tupe12334)! - Open Playwright traces in a new tab instead of embedding the external trace viewer in the release review page.

## 0.2.0

### Minor Changes

- [#59](https://github.com/tupe12334/fideslayer/pull/59) [`d5b9694`](https://github.com/tupe12334/fideslayer/commit/d5b96946a5e89f342c2dbaf6c2902faf5ea6d695) Thanks [@tupe12334](https://github.com/tupe12334)! - Wire the Run progress card up to the new evidence-progress API so progress reflects real backend state ([#49](https://github.com/tupe12334/fideslayer/issues/49)).

- [#59](https://github.com/tupe12334/fideslayer/pull/59) [`d5b9694`](https://github.com/tupe12334/fideslayer/commit/d5b96946a5e89f342c2dbaf6c2902faf5ea6d695) Thanks [@tupe12334](https://github.com/tupe12334)! - Add a live-updating Run progress card so run detail pages reflect progress as evidence streams in ([#48](https://github.com/tupe12334/fideslayer/issues/48)).

### Patch Changes

- [#73](https://github.com/tupe12334/fideslayer/pull/73) [`a837e16`](https://github.com/tupe12334/fideslayer/commit/a837e16e08ae3c045b79b9dff5d28806cf9a3f4b) Thanks [@tupe12334](https://github.com/tupe12334)! - Centralize web localStorage key definitions behind a shared registry.

- [#59](https://github.com/tupe12334/fideslayer/pull/59) [`d5b9694`](https://github.com/tupe12334/fideslayer/commit/d5b96946a5e89f342c2dbaf6c2902faf5ea6d695) Thanks [@tupe12334](https://github.com/tupe12334)! - Clarify Flow run setup and review UI, with clearer copy and updated screenshots for the pre-run preview and result surface ([#46](https://github.com/tupe12334/fideslayer/issues/46)).

- [#62](https://github.com/tupe12334/fideslayer/pull/62) [`38c8e45`](https://github.com/tupe12334/fideslayer/commit/38c8e459a287fcd4078977e533905045ba22995f) Thanks [@tupe12334](https://github.com/tupe12334)! - Prevent degraded or incomplete evidence from showing an unconditional Go recommendation, and surface the missing evidence as a decision-blocking callout.

- [#63](https://github.com/tupe12334/fideslayer/pull/63) [`a69be3a`](https://github.com/tupe12334/fideslayer/commit/a69be3a572882c4f8a8a6eebd56ce61d7f03651f) Thanks [@tupe12334](https://github.com/tupe12334)! - Map dogfood environments to initial prompts and pass the selected environment into runs.

- [#74](https://github.com/tupe12334/fideslayer/pull/74) [`27141fc`](https://github.com/tupe12334/fideslayer/commit/27141fc169751ed6a3bc73b9d8f3962c8a970518) Thanks [@tupe12334](https://github.com/tupe12334)! - Show actionable Settings environment validation errors before save and for API failures.

- [#65](https://github.com/tupe12334/fideslayer/pull/65) [`4fb98a3`](https://github.com/tupe12334/fideslayer/commit/4fb98a311cb69d05c35ef38df0cddda1bca1f010) Thanks [@tupe12334](https://github.com/tupe12334)! - Make Evidence readiness use a canonical required/conditional/optional artifact rule so missing Playwright trace blocks clean evidence completeness instead of looking nearly complete.

- [#64](https://github.com/tupe12334/fideslayer/pull/64) [`37e0e15`](https://github.com/tupe12334/fideslayer/commit/37e0e1526910c4bd72ac9059fe205689b30d8bcc) Thanks [@tupe12334](https://github.com/tupe12334)! - Reduce visible copy in the release decision surface by making details expandable and keeping evidence status as the primary content.

- [#71](https://github.com/tupe12334/fideslayer/pull/71) [`8ae57be`](https://github.com/tupe12334/fideslayer/commit/8ae57be5da9abfb62cfd5d60dc7d66790fc56c0a) Thanks [@tupe12334](https://github.com/tupe12334)! - Surface review-ready Agent Report metrics before raw runtime details.

- [#66](https://github.com/tupe12334/fideslayer/pull/66) [`9dce22f`](https://github.com/tupe12334/fideslayer/commit/9dce22f60c43a12eca304993c57d6e76f9cb4e0b) Thanks [@tupe12334](https://github.com/tupe12334)! - Show structured Agent Report answers before runtime debug text and keep container output out of the primary report.

- [#77](https://github.com/tupe12334/fideslayer/pull/77) [`44782d6`](https://github.com/tupe12334/fideslayer/commit/44782d68cafb13223dca8d32c15a8c0db1f2fb25) Thanks [@tupe12334](https://github.com/tupe12334)! - Avoid React key warnings when runtime artifacts arrive without local filesystem paths.

- [#67](https://github.com/tupe12334/fideslayer/pull/67) [`a864e9a`](https://github.com/tupe12334/fideslayer/commit/a864e9ae63406976bd328be83472f62ae99057d3) Thanks [@tupe12334](https://github.com/tupe12334)! - Use a predefined environment dropdown when starting dogfood runs.

- [#68](https://github.com/tupe12334/fideslayer/pull/68) [`0076b7a`](https://github.com/tupe12334/fideslayer/commit/0076b7a3d302896562693e141aafe0512f8a2d11) Thanks [@tupe12334](https://github.com/tupe12334)! - Show concise Run timing information on the release decision surface, including duration plus collapsible start, finish, and review timestamps.

- [#70](https://github.com/tupe12334/fideslayer/pull/70) [`b7edf2a`](https://github.com/tupe12334/fideslayer/commit/b7edf2a2089bd51838025aa95dd737da51a97f2b) Thanks [@tupe12334](https://github.com/tupe12334)! - Show Docker-backed runs as not applicable for Kubernetes adapter status.

- [#69](https://github.com/tupe12334/fideslayer/pull/69) [`a06478c`](https://github.com/tupe12334/fideslayer/commit/a06478ce9027ce37fb1b2df2691982da24988576) Thanks [@tupe12334](https://github.com/tupe12334)! - Persist predefined dogfood environment prompts in server settings.

- [#59](https://github.com/tupe12334/fideslayer/pull/59) [`d5b9694`](https://github.com/tupe12334/fideslayer/commit/d5b96946a5e89f342c2dbaf6c2902faf5ea6d695) Thanks [@tupe12334](https://github.com/tupe12334)! - Show a spinner in the result surface while run confidence is still pending, instead of leaving that state blank ([#57](https://github.com/tupe12334/fideslayer/issues/57)).

- [#59](https://github.com/tupe12334/fideslayer/pull/59) [`d5b9694`](https://github.com/tupe12334/fideslayer/commit/d5b96946a5e89f342c2dbaf6c2902faf5ea6d695) Thanks [@tupe12334](https://github.com/tupe12334)! - Fix duplicate and fallback child keys in the parallel agent section so React no longer warns or renders sibling agent outcomes incorrectly ([#51](https://github.com/tupe12334/fideslayer/issues/51)).

- [#61](https://github.com/tupe12334/fideslayer/pull/61) [`895ffa2`](https://github.com/tupe12334/fideslayer/commit/895ffa2d33b449698d0ea32ce4be7d09e9eee38d) Thanks [@tupe12334](https://github.com/tupe12334)! - Move theme controls from the run sidebar to the settings page.

- [#75](https://github.com/tupe12334/fideslayer/pull/75) [`7bfb7f5`](https://github.com/tupe12334/fideslayer/commit/7bfb7f563695589da1af0a2186299c1d7b9396ec) Thanks [@tupe12334](https://github.com/tupe12334)! - Show trust and required-evidence progress directly in the release decision metrics.

- [#59](https://github.com/tupe12334/fideslayer/pull/59) [`d5b9694`](https://github.com/tupe12334/fideslayer/commit/d5b96946a5e89f342c2dbaf6c2902faf5ea6d695) Thanks [@tupe12334](https://github.com/tupe12334)! - Fix run confidence getting stuck on "loading" forever by persisting the confidence score from the agent report when the manager status refreshes ([#58](https://github.com/tupe12334/fideslayer/issues/58)).
