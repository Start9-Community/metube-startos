import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2026.12.8:1',
  releaseNotes: {
    en_US: `- MeTube can now save downloads to a StartOS shared volume: give MeTube read/write access to a volume in StartOS, then choose it in Select Download Destination. A folder on an attached drive or a network share can then hold your downloads, and other services with access to the same volume can use them.
- Requires StartOS 0.4.3 or later.`,
    es_ES: `- MeTube ahora puede guardar las descargas en un volumen compartido de StartOS: dale a MeTube acceso de lectura y escritura a un volumen en StartOS y elígelo en Seleccionar destino de descarga. Así, una carpeta en una unidad conectada o en un recurso de red puede guardar tus descargas, y otros servicios con acceso al mismo volumen pueden usarlas.
- Requiere StartOS 0.4.3 o posterior.`,
    de_DE: `- MeTube kann Downloads jetzt auf einem geteilten StartOS-Volume speichern: Geben Sie MeTube in StartOS Lese-/Schreibzugriff auf ein Volume und wählen Sie es dann unter Download-Ziel auswählen. So kann ein Ordner auf einem angeschlossenen Laufwerk oder einer Netzwerkfreigabe Ihre Downloads aufnehmen, und andere Dienste mit Zugriff auf dasselbe Volume können sie nutzen.
- Erfordert StartOS 0.4.3 oder neuer.`,
    pl_PL: `- MeTube może teraz zapisywać pobrane pliki na woluminie współdzielonym StartOS: przyznaj MeTube dostęp do odczytu i zapisu do woluminu w StartOS, a następnie wybierz go w akcji Wybierz miejsce docelowe pobierania. Folder na podłączonym dysku lub udziale sieciowym może wtedy przechowywać Twoje pobrane pliki, a inne usługi z dostępem do tego samego woluminu mogą z nich korzystać.
- Wymaga StartOS 0.4.3 lub nowszego.`,
    fr_FR: `- MeTube peut désormais enregistrer les téléchargements sur un volume partagé StartOS : donnez à MeTube un accès en lecture/écriture à un volume dans StartOS, puis choisissez-le dans Sélectionner la destination des téléchargements. Un dossier sur un disque connecté ou un partage réseau peut alors accueillir vos téléchargements, et les autres services ayant accès au même volume peuvent les utiliser.
- Nécessite StartOS 0.4.3 ou ultérieur.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
