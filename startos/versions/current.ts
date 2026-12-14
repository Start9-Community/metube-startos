import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2026.12.14:0',
  releaseNotes: {
    en_US: `- Updates MeTube to 2026.12.14, with yt-dlp 2026.12.12.
- Fixes a connection leak that, after a few hundred added downloads, made MeTube run out of open files and reject new downloads until it was restarted.`,
    es_ES: `- Actualiza MeTube a 2026.12.14, con yt-dlp 2026.12.12.
- Corrige una fuga de conexiones por la que, tras unos cientos de descargas añadidas, MeTube se quedaba sin archivos abiertos y rechazaba nuevas descargas hasta reiniciarlo.`,
    de_DE: `- Aktualisiert MeTube auf 2026.12.14, mit yt-dlp 2026.12.12.
- Behebt ein Verbindungsleck, durch das MeTube nach einigen hundert hinzugefügten Downloads keine Dateien mehr öffnen konnte und neue Downloads bis zu einem Neustart ablehnte.`,
    pl_PL: `- Aktualizuje MeTube do wersji 2026.12.14 z yt-dlp 2026.12.12.
- Naprawia wyciek połączeń, przez który po kilkuset dodanych pobraniach MeTube wyczerpywał limit otwartych plików i odrzucał nowe pobrania aż do ponownego uruchomienia.`,
    fr_FR: `- Met à jour MeTube vers 2026.12.14, avec yt-dlp 2026.12.12.
- Corrige une fuite de connexions qui, après quelques centaines de téléchargements ajoutés, épuisait les fichiers ouverts de MeTube et lui faisait refuser de nouveaux téléchargements jusqu'à un redémarrage.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
