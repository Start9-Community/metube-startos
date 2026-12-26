import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2026.12.25:0',
  releaseNotes: {
    en_US: `- Updates MeTube to 2026.12.25.
- Applies MeTube's protection against downloads reaching private network addresses to ffmpeg's connections too.
- Adds upcoming streams that have no start time yet, cuts SponsorBlock segments before tags and cover art are written, and stops within seconds while a page is open.`,
    es_ES: `- Actualiza MeTube a 2026.12.25.
- Aplica también a las conexiones de ffmpeg la protección de MeTube contra descargas que acceden a direcciones de red privadas.
- Añade próximas emisiones que aún no tienen hora de inicio, corta los segmentos de SponsorBlock antes de escribir las etiquetas y la carátula, y se detiene en segundos aunque haya una página abierta.`,
    de_DE: `- Aktualisiert MeTube auf 2026.12.25.
- Wendet MeTubes Schutz vor Downloads, die private Netzwerkadressen erreichen, auch auf die Verbindungen von ffmpeg an.
- Nimmt angekündigte Streams ohne Startzeit an, schneidet SponsorBlock-Segmente heraus, bevor Tags und Cover geschrieben werden, und stoppt innerhalb von Sekunden, auch wenn eine Seite geöffnet ist.`,
    pl_PL: `- Aktualizuje MeTube do wersji 2026.12.25.
- Obejmuje także połączenia ffmpeg ochroną MeTube przed pobieraniem z adresów sieci prywatnej.
- Dodaje nadchodzące transmisje bez ustalonej godziny rozpoczęcia, wycina segmenty SponsorBlock przed zapisaniem tagów i okładki oraz zatrzymuje się w kilka sekund, nawet gdy strona jest otwarta.`,
    fr_FR: `- Met à jour MeTube vers 2026.12.25.
- Applique aussi aux connexions de ffmpeg la protection de MeTube contre les téléchargements qui atteignent des adresses de réseau privé.
- Ajoute les diffusions à venir sans heure de début, coupe les segments SponsorBlock avant l’écriture des tags et de la pochette, et s’arrête en quelques secondes même si une page est ouverte.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
