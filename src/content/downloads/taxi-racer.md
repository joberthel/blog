---
title: Taxi Racer
subtitle: Taxispiel für MS-DOS
version: "0.1.0"
date: 2026-11-30
summary: Taxispiel aus der Vogelperspektive für MS-DOS, geschrieben in 16-Bit-Assembler für den Highscreen Handy Organizer. Fahrgäste einsammeln und rechtzeitig ans Ziel bringen, möglichst ohne Crash.
sourceUrl: https://github.com/joberthel/taxi-racer
files:
  - platform: MS-DOS 16-Bit (8086)
    url: https://github.com/joberthel/taxi-racer/releases/download/v0.1.0/TAXI.COM
    size: 35,4 KB
---

<video controls preload="metadata" width="640" height="480" src="/media/taxi-racer.mp4">
  <a href="/media/taxi-racer.mp4">Video herunterladen (MP4)</a>
</video>

Taxi Racer ist eine Hommage an „Der Taxi Racer in Berlin“ und „Der Taxi Racer in New York“. Beide sind natürlich billige Kopien von „Crazy Taxi“. Trotzdem haben mein Bruder und ich sehr viele Stunden damit verbracht. Da war es nur konsequent, eine CGA-DOS-Version für den Highscreen Handy Organizer zu bauen, optisch angelehnt an die ersten beiden GTA-Teile.

### Spielprinzip

Wer am Straßenrand winkt, will mit. Halte daneben an, lass den Fahrgast einsteigen und folge dem Pfeil zum Ziel. Jeder Crash kostet Fahrpreis und Geduld. Sind Geduld oder Zeit am Ende, steigt der Fahrgast aus, ohne zu bezahlen. Eine Schicht dauert fünf Minuten. Die besten Ergebnisse landen in der Bestenliste.

### Systemvoraussetzungen

- 8086-kompatibler Prozessor (entwickelt für den NEC V30 mit 7,15 MHz)
- CGA-Grafik (640×200 Pixel, schwarz-weiß)
- MS-DOS ab 3.0 und etwa 89 KB freier Arbeitsspeicher

### Start

Kopiere `TAXI.COM` auf den DOS-Rechner und rufe `TAXI` auf. Für eine invertierte Darstellung nutzt du `TAXI /INV`. Die Bestenliste legt das Spiel als `TAXI.HI` im selben Verzeichnis ab.

### Steuerung

| Taste | Funktion |
| --- | --- |
| **Pfeiltasten** | Gas, Bremse und Lenkung |
| **Strg** | Handbremse zum Driften |
| **H** | Hupe |
| **R** | Fahrgast rauswerfen |
| **P** | Pause |
| **M** | Ton an/aus |
| **I** | Darstellung invertieren |
| **Enter** | Schicht starten |
| **Esc** | Schicht beenden; im Titelbild zurück zu DOS |

### SHA-256-Prüfsumme (v0.1.0)

Die Prüfsumme steht auch als Datei [SHA256SUMS](https://github.com/joberthel/taxi-racer/releases/download/v0.1.0/SHA256SUMS) beim [GitHub-Release](https://github.com/joberthel/taxi-racer/releases/tag/v0.1.0) bereit:

```text
693c34adcf039a9650a4ce8920c09526af94e7d7419445c1de0235022e3c2de6  TAXI.COM
```
