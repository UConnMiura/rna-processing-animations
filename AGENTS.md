# Codex development instructions

Project title: RNA Processing Animations. Keep this a dependency-free static site suitable for GitHub Pages. Each module has an independent URL; preserve prior behavior and do not replace unrelated modules when revising one. Commit before large edits. The current source is a reconstructed browser port, not a byte-for-byte archive of ChatGPT AppBlocks. Keep the original conversation as the reference for visual comparisons.

## Visual rules
- DNA: blue double lines with a local moving transcription bubble. No exon/intron labels on DNA.
- Pol II: purple, travels left to right; RNA 5′ at upstream end, 3′ at polymerase. Dragging should work on pointer/touch devices.
- Exons: uniform orange rectangles. Introns: thin tan lines. UTR: thin orange line. Coding rectangle in both APA modes is exactly the same size; no protruding stop-codon line.
- Poly(A): green A letters only, no line or template under them. Rotate the glyphs naturally with the RNA tangent (upside-down is correct when pointing left).
- Complementary sequences: teal highlights. No ball-like intron markers in backsplicing.
- Smooth continuous curves, no unintended self-crossing, no angular kinks, no disconnected RNA segments. Do not switch to a different geometry at the final fold frame. Pairing should be antiparallel. Preserve apparent RNA length where feasible; distances/times are schematic.
- Keep Play/Pause, Reset, Next event, timeline scrub, speed and accessible controls. Preserve desktop/tablet/mobile layout.

## Biological module rules
1. Transcription: basic nascent RNA growth.
2. Cleavage: fixed site on RNA, cut once, upstream drops, polyadenylation without a template; downstream RNA grows then degrades from 5′ end, polymerase terminates. No AAUAAA or processing-factor clutter.
3. Co-transcriptional splicing: introns loop out and detach while Pol II remains engaged; downstream splice site must be transcribed first.
4. Integrated: compare co-, post-transcriptional and mixed splicing with cleavage/polyadenylation. Same final isoform.
5. Alternative splicing: E2 included or skipped; both introns and E2 initially visible; skipped E2 remains in excised lariat. No poly(A).
6. Same alternative splicing followed by cleavage/polyadenylation.
7. Backsplicing: introns approach first, bringing E2 splice sites together; no explicit base pairing required; stop after E2 circle is released, with Pol II engaged and flanking RNA unprocessed.
8. APA: proximal cleavage vs proximal bypass then distal cleavage; same coding rectangle and same poly(A) tail depiction; cleavage precedes termination.
9. Hypothetical 3′UTR–intron interaction: both flanking introns persist through cleavage and polyadenylation; 3′UTR folds back to upstream intron, no crossover, smooth rounded loop, tail points left with rotated As. Pairing favors E2 inclusion in this illustrative model, no pairing favors skipping. Do not present this as established universal regulation. Keep complementary sequence in final 3′UTR. The folding geometry is a priority for visual and numerical QA.

## QA before public release
- Test each mode, all controls, timeline boundaries and drag on desktop/mobile.
- Sample module 9 curve at many intermediate frames; test line-segment intersections and tangent continuity, confirm teal marks and duplex alignment, tail direction, clipping and plausible RNA contour length. Visual review is essential.
- Check splice-site availability, correct cleavage boundaries, polarity and final outcomes.
- Use browser screenshots and report any remaining flaws; do not claim a test passed unless it actually ran.
- Prefer localized per-module changes; shared renderer changes require regression checks on all nine modules.
