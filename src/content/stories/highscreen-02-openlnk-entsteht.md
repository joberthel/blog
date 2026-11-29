---
title: "Teil 2: Das INTERLNK-Protokoll knacken – OpenLNK entsteht"
date: 2026-11-28
project: highscreen-organizer
---

Die Idee mit dem ESP32 hing an einer Frage: Was schicken `INTERLNK.EXE` und `INTERSVR.EXE` eigentlich über die serielle Schnittstelle? Eine offizielle Dokumentation gibt es nicht, also blieb nur der direkte Weg: mitschneiden, auswerten und erst dann etwas Eigenes bauen. Das Ergebnis ist [OpenLNK](https://github.com/joberthel/openlnk).

## Zwei virtuelle Rechner statt echter Hardware

Zum Mithören brauchte ich beide Seiten: einen Client mit `INTERLNK` und einen Server mit `INTERSVR`. Statt dafür zwei alte PCs aufzubauen, liefen im Emulator 86Box zwei virtuelle Rechner mit echtem MS-DOS 6.22. Schon das Aufsetzen hielt auf, weil die Setup-Disketten in Microsofts eigener KWAJ-Kompression stecken und ich aus der Konfiguration der virtuellen XT-Rechner erst CD-ROM- und `HIMEM`-Treiber werfen musste, mit denen sie nichts anfangen konnten.

Wichtig war außerdem die passende serielle Hardware. Ein alter 8250-UART kann nur ein einziges empfangenes Byte puffern, ein späterer 16550A bis zu 16. Da das Protokoll mit beiden Chips klarkommen muss, habe ich für jede Variante eine eigene Maschine angelegt.

Zwischen die beiden virtuellen COM-Ports kam ein kleiner Proxy, der jedes Byte mit Zeitstempel und Richtung mitschrieb und weitergab. Der emulierte 8250 verschluckte allerdings Bytes, sobald der Proxy sie zu schnell durchreichte, weshalb ich die Ausgabe zeitlich drosseln musste. Mein erster Versuch mit `sleep()` war unter macOS dafür zu ungenau, weil das System kurze Pausen zusammenlegt.

## Was über die Leitung geht

Mit diesem Aufbau habe ich sieben Abläufe durchgespielt und mitgeschnitten: Verbindungsaufbau bei niedriger und hoher Geschwindigkeit, `INTERSVR /RCOPY` (damit überträgt ein DOS-Rechner selbst ohne `INTERLNK` die Programme), Laufwerkserkennung, Lesen und Schreiben von Sektoren, Diskettenwechsel und Fehlerfälle. Am Ende kamen 774.590 Bytes an Mitschnitten zusammen.

Schon die ersten sechs Bytes folgen einem festen Muster:

```text
AA -> 00    Sync-Probe 1
55 -> FF    Sync-Probe 2
5A -> 11    Sync-Probe 3: Verbindung steht (9600 Baud)
```

Der Client klopft dreimal an, der Server antwortet jeweils mit einem festen Wert. Direkt danach folgt der erste echte Frame:

```text
C->S 80  S->C 7F   Header (kurze Länge, Seq 0);
                   Antwort = invertierter Header
C->S 02  S->C 02   Länge = 2 Bytes (Echo)
C->S 00  S->C 00   Nutzdaten, Byte 1
C->S 00  S->C 00   Nutzdaten, Byte 2
C->S 5D  S->C 5D   CRC High-Byte (Echo)
C->S 03  S->C 80   CRC Low-Byte: kein Echo, sondern
                   Quittung = Header zurück
```

Der Empfänger schickt jedes einzelne Byte sofort zurück. Das ersetzt die Hardware-Flusskontrolle: Der Sender wartet erst auf das Echo, bevor das nächste Byte rausgeht. Deswegen braucht man keine Handshake-Leitungen und kommt mit drei Adern aus. Für den Anschluss des ESP32 an den Organizer trifft sich das gut. Auf schnelleren Verbindungen lässt sich das Echo abschalten; ein einzelnes Bit im Header zeigt an, welcher Modus aktiv ist.

Bei der Prüfsumme musste ich etwas probieren: Es ist eine invertierte CRC-16 mit dem üblichen Polynom `0x1021`. Als einziger Wert im gesamten Protokoll wird sie mit dem höherwertigen Byte zuerst übertragen. Schickt man einen kompletten, korrekten Frame samt CRC durch die Berechnung, kommt immer `0x1D0F` heraus. Der Empfänger muss die Prüfsumme also nicht separat ausrechnen und abgleichen, sondern prüft am Ende nur auf diesen festen Wert.

Auch die Geschwindigkeit handeln beide Seiten selbst aus. Jede Verbindung startet bei 9600 Baud und tastet sich stufenweise bis 115200 Baud hoch. Nach jedem Schritt tauschen Client und Server 15 Bytepaare mit einem festen Testmuster aus; schlägt eines fehl, geht es eine Stufe zurück. Läuft gerade kein Datenverkehr, sendet das Protokoll im Takt des BIOS-Timers (18,2-mal pro Sekunde) ein Wachhalte-Byte. Bleibt die Antwort mehr als zehnmal aus, startet die Verbindung wieder bei `AA / 55 / 5A`.

## Sektoren statt Dateien

Eine Schicht höher wurde der Aufbau deutlich klarer: `INTERLNK` ist im Kern ein Blockgerätetreiber über die serielle Leitung. Jeden Befehl, den DOS an einen Laufwerkstreiber schickt (Datenträger gewechselt, Parameter liefern, Sektor lesen, Sektor schreiben), verpackt der Client in eine Anfrage und lässt ihn vom Server ausführen. Der Server sieht dabei nie Dateien, sondern nur Sektoren. Dass dort FAT-Dateisysteme liegen, weiß allein der DOS-Kernel auf der Gegenseite.

Wenn der Server nur Sektoren liefern muss, kann er sie ebenso gut aus einem Disk-Image oder direkt aus einem normalen Ordner zusammensetzen. Genau das macht `opensvr --dir`: Es baut aus einem Ordner auf dem Mac zur Laufzeit ein virtuelles FAT16-Laufwerk. Ändert sich im Ordner etwas, meldet der Server beim nächsten Check einfach „Datenträger gewechselt“, und DOS liest das Verzeichnis neu ein.

## Analyse und Code trennen

Da ich OpenLNK unter freier Lizenz veröffentlichen wollte, war mir eine saubere Trennung wichtig. Wo die Mitschnitte nicht reichten (vollständige Opcode-Tabelle, Baudraten-Teiler, Wiederholungsregeln), habe ich per Disassembler in den rechtmäßig erworbenen Originalprogrammen nachgesehen, ausschließlich zur Interoperabilität nach § 69e UrhG. Die geleakten Quelltexte habe ich nie angefasst.

Im Repository sind Analyse und Implementierung strikt getrennt. Hinüberwandern darf nur eine formale Protokollbeschreibung samt 24 Testfällen aus den Mitschnitten, kein Pseudocode und keine Notizen; ein Skript prüft das bei jedem Commit. Als Gegenprobe habe ich die Beschreibung gegen alle Mitschnitte laufen lassen: Alle 923 Frames lassen sich fehlerfrei dekodieren und jede Prüfsumme passt.

## Der Nachbau

Auf dieser Basis habe ich `libopenlnk` in striktem C99 geschrieben, ohne `malloc` und ohne Fließkommazahlen, damit derselbe Code auf PC, ESP32 und einem 8086 läuft. Ein statischer Puffer von gut 8 KB reicht für jeden Frame im gesamten Protokoll.

Am nächsten Morgen stand der erste Kreuztest in 86Box an: das originale `INTERLNK.EXE` gegen meinen `opensvr`, danach mein Client gegen das originale `INTERSVR.EXE`. Beide Richtungen liefen.

Anschließend entstand der Client auch für DOS selbst: in 16 Bit, ohne C-Laufzeitbibliothek und mit direktem Zugriff auf die UART-Register des COM-Ports. Die erste Version des ladbaren Treibers belegte 26 KB Arbeitsspeicher, nach dem Aufräumen sind es knapp 14 KB. Der originale `INTERLNK` kommt mit rund 8 KB aus, ist allerdings auch in Assembler geschrieben. Parallel dazu habe ich den ersten Port für den ESP32 mit SD-Karte gebaut.

## Was erst auf echter Hardware schiefging

Emulatoren verzeihen einiges. Mit echten Kabeln und echten UARTs tauchten vier neue Probleme auf:

- Ein 8-KB-Frame ist in der Emulation sofort da, über eine echte Leitung mit 115200 Baud braucht er rund 0,7 Sekunden. Mein Server brach das Warten schlicht zu früh ab.
- Ein USB-Seriell-Adapter ohne Handshake-Leitungen blieb hängen, weil die Schnittstelle noch auf Hardware-Handshake stand.
- Verbindet sich der Client neu, schickt er sein `0xAA` mit 9600 Baud, während der Server noch mit 115200 Baud lauscht. Für den schnelleren Empfänger dauert jedes Bit zwölfmal so lang; er sieht lange Nullphasen und liest vier Nullbytes mit Framing-Error. Ausgerechnet `00 00 00 00` sah für meine Frame-Erkennung wie ein gültiger Header aus.
- Das Boot-Sektor-Format einer RAM-Disk weicht von dem einer Festplatte ab (keine Signatur `55 AA`, älteres Parameter-Format). Mein Server fragt DOS jetzt zusätzlich direkt nach der Geometrie.

## Am Highscreen Handy Organizer

Zum Schluss kam der Highscreen selbst ans Kabel: USB-Seriell-Adapter am Mac, `opensvr` mit einem Ordner voller Programme gestartet. Auf dem Organizer lief das originale `INTERLNK` aus seinem abgespeckten DOS 5.0, ohne dass ich dort ein einziges Byte eigenen Code installieren musste.

![Der Highscreen Handy Organizer verbunden mit einem modernen Mac direkt über INTERLNK und OpenSVR](./bilder/highscreen-02-openlnk.jpg "Der Highscreen Handy Organizer verbunden mit einem modernen Mac direkt über INTERLNK und OpenSVR")

Der Mac-Ordner erschien als Laufwerk auf dem Organizer. Damit konnte ich Dateien auf ein Gerät übertragen, das sonst nur schwer erhältliche Speicherkarten nimmt.

Als Nächstes ersetzt der ESP32 mit SD-Karte den Mac, damit der Organizer ohne zweiten Rechner auskommt und dauerhaft Speicher hat. Der Code dafür liegt schon im Repository, jetzt fehlt noch die Platine.

Fertige Pakete (macOS, Linux, Windows, 16-Bit-DOS, ESP32) gibt es auf der [OpenLNK-Downloadseite](/downloads/openlnk/), den Quelltext samt Protokollbeschreibung auf [GitHub](https://github.com/joberthel/openlnk).
