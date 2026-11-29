# AdrrexAI – desktop (Windows)

- Web aplikace je v `../docs/` a běží na GitHub Pages: https://adaml2014.github.io/adrrexai/
- Desktop ji načítá z webu → změna `docs/index.html` = nový vzhled hned po dalším spuštění.
- Nová verze .exe: zvyš `version` v `desktop/package.json`, pak `git tag v1.0.1` a `git push --tags`.
  GitHub Actions postaví instalátor do Releases a nainstalované aplikace se samy aktualizují.
