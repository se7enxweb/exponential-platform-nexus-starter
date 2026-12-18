# Eine react_media-Site bearbeiten

Die Administration bleibt, wie sie ist (admin4l): jeder Inhalt, jedes Layout und jede Einstellung wird dort
bearbeitet; Vorschau und Versionsansicht funktionieren wie bei media.

Das Bearbeitungsformular der Site (`<Präfix>/content/edit/<Objekt-ID>`)
ist auch auf einer react_media-Site das PHP-Formular von media: der SSR-Dienst gibt jede `content/edit`-Adresse an
PHP weiter, bevor er etwas nachschlägt (Grund `edit form`). Formular, Entwurf, Veröffentlichen, Speichern und
Verwerfen funktionieren genau wie bei media, und die Seite wird nie gecacht.

Mit `content/edit` in `enabledModules` (site.config.json) zeichnet React das Formular des eigenen Entwurfs eines
angemeldeten Redakteurs (`<Präfix>/content/edit/<Objekt-ID>/<Version>/<Sprache>`, wohin der Kernel nach dem Öffnen des
Entwurfs weiterleitet) für die portierten Klassen, zuerst die HTML-Box (`ng_htmlbox`: Textzeile, Textblock, Metadaten).
Das Formular ist das von media, Feld für Feld; es sendet an `content/edit` des Kernels mit denselben Namen, Buttons und
demselben Formular-Token, sodass Veröffentlichen, Speichern, Verwerfen, Validierungsfehler und Workflows beim Kernel
bleiben. Die Daten kommen aus der API-Operation `editorial.drafts.form` (Set `editorial`, für den Siteaccess react
eingeschaltet), bei jeder Anfrage mit der Sitzung des Redakteurs gelesen und nie gecacht. Jede andere Klasse oder
jeder andere Datentyp, ein Entwurf, dessen Bearbeitungssperre ein anderer Benutzer hält, eine Übersetzung und jeder
Besucher ohne Sitzung bekommen das PHP-Formular von media, mit dem Grund (`edit form: <Klasse> not ported`,
`edit form: locked`, ...). Ein Redakteur mit der Redaktionsleiste (expwt, Richtlinie `expwt/use`) bekommt sie
auch im React-Formular: der Dienst liest die Kopie desselben Formulars beim Kernel mit der Sitzung des Redakteurs und
setzt Element und Skript der Leiste Byte für Byte vor </body> ein, wie der Kernel (kann die Kopie nicht gelesen werden,
oder hat die Leiste eine Form, die der Dienst nicht kennt, bekommt PHP das Formular, Gründe `editor sidebar: kernel page
<Status>`, `editor sidebar: unknown markup`). Die `data-render`-Zeiten, die expwt für `expwt/performance` anhängt,
gehören zum Rendern beim Kernel und werden weggelassen.

## Direkt auf der Seite bearbeiten

Auf der Site selbst anmelden (Benutzermenü, Anmelden). Auf einer Seite, die Sie bearbeiten dürfen, erscheint die
Bearbeitungsleiste:

1. Titel oder Einleitung der Seite anklicken: das Feld wird bearbeitbar. Tippen; Escape stellt den Text wieder her.
2. Jede Änderung wird kurz nach dem letzten Tastendruck als **Entwurf** gespeichert. Besucher sehen weiter die
   veröffentlichte Seite.
3. **Veröffentlichen** veröffentlicht die Entwürfe. Die Workflows des Inhalts (Freigabe und Ähnliches) laufen wie bei
   jeder Veröffentlichung. **Verwerfen** löscht die Entwürfe.

Die Leiste veröffentlicht nicht über eine Änderung, die eine andere Person inzwischen veröffentlicht hat; die Seite
neu laden und erneut bearbeiten.

Direkt bearbeitbar sind heute Titel und Einleitung von Artikeln, Blogbeiträgen und Kategorien. Jedes andere Feld und
die Layout-Blöcke werden in der Administration bearbeitet.

Die Bearbeitung nutzt Ihre eigene Sitzung: die Seite enthält keinen Schlüssel, und Besucher laden den Editor nie.
