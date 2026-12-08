# RNA Processing Animations

Interactive, browser-based educational illustrations of transcription and RNA processing. Nine modules, with selectable scenarios where relevant. No installation or external JavaScript dependencies.

## Run locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000 in a browser. Alternatively open `index.html` directly. Each animation is a standalone page using the shared assets folder.

## Modules

1. Transcription
2. Cleavage, polyadenylation and termination
3. Co-transcriptional splicing
4. Integrated RNA processing (co/post/mixed)
5. Alternative splicing
6. Alternative splicing and polyadenylation
7. Backsplicing and circular RNA
8. Alternative polyadenylation
9. 3′UTR–intron interactions influencing splicing (hypothetical)
10. APA II: sequential proximal and distal processing with persistent product comparison

## GitHub and GitHub Pages

Create an empty public repository named `rna-processing-animations` (do not initialize it with extra files if pushing this folder). From this folder:

```bash
git init -b main
git add .
git commit -m "Initial RNA processing animation prototype"
git remote add origin https://github.com/YOUR_USERNAME/rna-processing-animations.git
git push -u origin main
```

The included GitHub Actions workflow tests all modules and deploys the site after each push to `main`. In GitHub Settings → Pages, select **GitHub Actions** as the source. The expected project URL is `https://YOUR_USERNAME.github.io/rna-processing-animations/`.

## Codex

Open this folder in VS Code, launch Codex, and ask it to read `AGENTS.md` and `TESTING.md`. Start by reviewing module 9's folding trajectory and pairing geometry. Keep the existing modules separate and use commits to preserve versions.

## Provenance and status

This is a reconstructed browser implementation of the nine conversational animation modules, not an exact export of the original AppBlock source. Earlier source was not fully recoverable; later modules were ported into a common renderer rather than copied verbatim. It is a development preview. Scientific timing and geometry are schematic. Module 9 is explicitly hypothetical. See `TESTING.md` for test scope and known limitations. No GitHub repository has been created or published by this package.

## Feedback

Use GitHub Issues once published. Include module, mode, timeline percentage, browser/device and steps to reproduce. A feedback page links to the Issues tab when served at a standard GitHub Pages project URL.

## License

The site and source code are available under the [MIT License](LICENSE).
