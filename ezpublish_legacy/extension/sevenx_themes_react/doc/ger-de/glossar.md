# Glossar

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Die Begriffe dieser Leitfäden, alphabetisch nach dem englischen Fachbegriff, der in Code und Oberfläche steht.

| Begriff | Bedeutung |
|---|---|
| **Alias (Bild-Alias)** | eine benannte Größe eines Bildes (`i160`, `i320`, `i480`, `i1320`), vom Kernel bei Bedarf erzeugt; siehe [Bilder](bilder.md) |
| **API answer cache** (Antwort-Cache) | der Cache des SSR-Dienstes für GraphQL-Antworten, im Prozess oder in Valkey, per Cache-Tags geleert |
| **Block** | ein Baustein einer Layout-Zone: ein Titel, Rich Text, eine Liste, ein Button; gerendert von `Layout.tsx` |
| **Block definition** (Blockdefinition) | die Art eines Blocks (`list`, `title`, `gallery` ...); `RENDERED_BLOCKS` listet die, die React rendert |
| **Cache tag** | eine Markierung an einer Antwort oder Seite (`c312`, `ez-all`), die eine Leerung nennt; gesendet als `X-Exponential-Cache-Tags` |
| **Class** (Inhaltsklasse) | der Typ eines Inhaltsobjekts mit seinen Feldern; Bezeichner wie `ng_article` |
| **Collection** | die Einträge eines Listenblocks: manuell oder dynamisch (eine Abfrage, die der Seite folgt) |
| **Content object** (Inhaltsobjekt) | ein Inhalt mit Versionen und Übersetzungen; er liegt an einem oder mehreren Knoten |
| **Content tree** (Inhaltsbaum) | die Hierarchie der Knoten; URLs folgen ihr |
| **Decline** (Ablehnen) | die Antwort des SSR-Dienstes für eine Seite, die er nicht rendert: 501, `X-Exp-SSR: pass` |
| **Design chain** (Designkette) | die Designs, in denen ein Siteaccess nach Templates sucht: `react_media, media, ezwebin, standard, base` |
| **enabledModules** | die Modulseiten und Knotenansichten, die React rendert, namentlich eingeschaltet in `site.config.json` |
| **enabledTypes** | die Inhaltsklassen, die React rendert, namentlich eingeschaltet in `site.config.json` |
| **Exponential Layouts** | der Seitenbaukasten von Exponential: Layouts mit Zonen und Blöcken |
| **Field / attribute** (Feld) | ein Wert eines Inhaltsobjekts: Text, Rich Text, Bild, Relation ... |
| **Front** (Frontend-Server) | der Webserver vor Node (vcc, das node-Modul von Velocity, nginx), der auf PHP zurückfällt |
| **Full view** (Vollansicht) | die Seite eines Inhaltsobjekts; in React die Komponenten von `FULL_VIEWS` |
| **GraphQL API** | die API des Kernels unter `/api/graphql`, je Siteaccess mit `exp:graphql:enable` eingeschaltet |
| **holdAliases** | einzelne Adressen, die bei PHP bleiben, jeweils mit Begründung |
| **Hydration** | der Browser verbindet React mit dem HTML des Servers (`hydrateRoot`) |
| **Item view** (Eintragsansicht) | wie ein Inhaltsobjekt in einer Liste aussieht (standard, line, mini, overlay ...); `views.tsx` |
| **Layout** | die Anordnung von Zonen und Blöcken einer Seite, über Layout-Regeln zugewiesen |
| **media** | das PHP-Design aus `sevenx_themes_media`, das `react_media` nachbildet und auf das es zurückfällt |
| **Node / location** (Knoten) | ein Ort eines Inhaltsobjekts im Baum, mit Knoten-ID und URL-Alias |
| **Page cache** (Seitencache) | der Cache des SSR-Dienstes für gerenderte Seiten im Prozess, auf Platte gesichert |
| **Parity** (Parität) | wie nah die React-Seite an der media-Seite ist, als normalisierter DOM-Vergleich |
| **PHP fallback** (PHP-Rückfall) | PHP `media` beantwortet jede Seite, die Node ablehnt, bei der es scheitert oder die es nicht erreicht |
| **Public read key** (öffentlicher Leseschlüssel) | ein API-Schlüssel, der nur liest, angelegt mit `exp:graphql:public-key`; `EXP_SSR_API_KEY` |
| **Purge** (Leeren) | gecachte Antworten verwerfen und Seiten per Tag als veraltet markieren (Webhook oder `/_ssr/purge`) |
| **react_media** | dieses Design: media, gerendert mit React; sein Template-Ordner ist absichtlich leer |
| **Request shield** | der Schutz des Kernels vor missbräuchlichem Verkehr (`exp_request_shield`); der SSR signiert seine eigenen Aufrufe dafür |
| **Shared layout** (geteiltes Layout) | ein Layout, mit dessen Zonen andere verknüpft sind (Kopf, Fuß) |
| **Site package** (Site-Paket) | ein Paket, das eine ganze Site installiert; `sevenx_multisite_react` installiert dieses Design |
| **Siteaccess** | eine Ausprägung der Installation: ihre Einstellungen, ihr Design, ihre Sprache und ihr URL-Präfix |
| **site.config.json** | die Laufzeiteinstellungen des SSR-Dienstes (Menüs, Schalter), geschrieben von `exp:react:config` |
| **SSR** | Server-Side Rendering: React erzeugt HTML in Node, bevor im Browser ein Skript läuft |
| **Stale-while-revalidate** | die letzte Kopie ausliefern, während im Hintergrund ein neuer Render läuft |
| **URL alias** (URL-Alias) | die lesbare Adresse eines Knotens (`fitness/ten-minutes`); `parseRequestPath()` liest sie |
| **vcc** | das Steuerwerkzeug auf Plesk-Seite, das Node-Engines mit PHP-Rückfall betreibt |
| **Velocity (vc)** | der eigene Anwendungsserver von Exponential; sein Modul `node` leitet ein Präfix an Node |
| **View parameters** (View-Parameter) | Segmente wie `(offset)/10` in einer URL; solche Seiten gehen an PHP |
| **Warm-up** (Aufwärmen) | der Dienst rendert die Startseite und die verlinkten Seiten, bevor Besucher kommen |
| **Webhook** | der signierte Aufruf des Kernels an `/_ssr/webhook` nach einer Veröffentlichung, mit den zu leerenden Tags |
| **X-Exp-Self** | der Header mit der Eigensignatur des SSR für den Request Shield |
| **Zone** | ein Bereich eines Layouts, der Blöcke enthält; eine Zone kann mit der Zone eines geteilten Layouts verknüpft sein |

## Siehe auch

- [React-Konzepte: Einführung](konzepte-einsteiger.md)
- [FAQ](faq.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [HTTP-Header und Endpunkte](http-header-und-endpunkte.md)
