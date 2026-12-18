import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2026.12.17:0',
  releaseNotes: {
    en_US: `- Updates MeTube to 2026.12.17.
- Keeps a finished video when its audio is downloaded afterwards, shows the duration of completed downloads, and lets a downloaded video play again from the browser's cache.
- Caption .txt files no longer contain stray cue numbers.`,
    es_ES: `- Actualiza MeTube a 2026.12.17.
- Conserva un vídeo terminado cuando después se descarga su audio, muestra la duración de las descargas completadas y permite volver a reproducir un vídeo descargado desde la caché del navegador.
- Los archivos de subtítulos .txt ya no contienen números de entrada sueltos.`,
    de_DE: `- Aktualisiert MeTube auf 2026.12.17.
- Behält ein fertiges Video, wenn danach seine Audiospur heruntergeladen wird, zeigt die Dauer abgeschlossener Downloads an und spielt ein heruntergeladenes Video wieder aus dem Browser-Cache ab.
- Untertitel-.txt-Dateien enthalten keine verirrten Cue-Nummern mehr.`,
    pl_PL: `- Aktualizuje MeTube do wersji 2026.12.17.
- Zachowuje gotowy film, gdy później zostanie pobrany jego dźwięk, pokazuje czas trwania ukończonych pobrań i pozwala ponownie odtworzyć pobrany film z pamięci podręcznej przeglądarki.
- Pliki napisów .txt nie zawierają już zbędnych numerów wpisów.`,
    fr_FR: `- Met à jour MeTube vers 2026.12.17.
- Conserve une vidéo terminée lorsque son audio est téléchargé ensuite, affiche la durée des téléchargements terminés et permet de relire une vidéo téléchargée depuis le cache du navigateur.
- Les fichiers de sous-titres .txt ne contiennent plus de numéros de repère parasites.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
