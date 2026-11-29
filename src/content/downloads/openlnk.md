---
title: OpenLNK
subtitle: INTERLNK & INTERSVR für moderne PCs
version: "0.3.2"
date: 2026-11-27
summary: Open-Source-Implementierung von INTERLNK.EXE und INTERSVR.EXE in ISO C99. Verbindet echte MS-DOS-Rechner über RS-232 (Nullmodem) direkt mit modernen Systemen, kompatibel zum Originalprotokoll.
sourceUrl: https://github.com/joberthel/openlnk
license: MIT
project: highscreen-organizer
files:
  - platform: macOS (Universal)
    url: https://github.com/joberthel/openlnk/releases/download/v0.3.2/openlnk-v0.3.2-macos-universal.tar.gz
    size: 153,8 KB
  - platform: Linux (x86_64)
    url: https://github.com/joberthel/openlnk/releases/download/v0.3.2/openlnk-v0.3.2-linux-x86_64.tar.gz
    size: 95,9 KB
  - platform: Linux (ARM64)
    url: https://github.com/joberthel/openlnk/releases/download/v0.3.2/openlnk-v0.3.2-linux-arm64.tar.gz
    size: 91,0 KB
  - platform: Windows (x86_64)
    url: https://github.com/joberthel/openlnk/releases/download/v0.3.2/openlnk-v0.3.2-windows-x86_64.zip
    size: 61,3 KB
  - platform: MS-DOS 16-Bit (8086)
    url: https://github.com/joberthel/openlnk/releases/download/v0.3.2/openlnk-v0.3.2-dos16.zip
    size: 28,7 KB
  - platform: ESP32 (Arduino / PlatformIO)
    url: https://github.com/joberthel/openlnk/releases/download/v0.3.2/openlnk-v0.3.2-arduino-esp32.zip
    size: 84,8 KB
---

OpenLNK ist eine Clean-Room-Neuimplementierung des seriellen Protokolls von `INTERLNK.EXE` und `INTERSVR.EXE` aus MS-DOS 5.0 und 6.22. Über ein einfaches **3-Draht-Nullmodemkabel** (RS-232: `TXD ↔ RXD`, `RXD ↔ TXD`, `GND`) kommunizieren moderne PCs direkt und ohne DOSBox mit echter DOS-Hardware bei bis zu **115200 Baud**.

### Kurzanleitung

- **Verzeichnis vom modernen PC für DOS freigeben:**

  ```sh
  opensvr --port /dev/ttyUSB0 --dir ~/dos_share --label DOSSHARE -v
  ```

  Auf DOS-Seite entweder das originale `INTERLNK.EXE` oder `DEVICE=C:\OPENLNK\OPENLNK.SYS /COM1` laden. Alternativ ohne Neustart direkt `OPENLNK /COM1 /DIR` aufrufen.

- **Vom modernen PC auf einen DOS-Server (`INTERSVR` oder `OPENSVR`) zugreifen:**

  ```sh
  openlnk --port /dev/ttyUSB0 --unit C ls
  openlnk --port /dev/ttyUSB0 --unit C shell
  ```

**Hinweis für macOS:** Da die Universal-Binaries nur ad-hoc signiert sind, nach dem Download über den Browser noch vor dem Entpacken das Quarantäne-Attribut entfernen:

```sh
xattr -c openlnk-v0.3.2-macos-universal.tar.gz && tar -xzf openlnk-v0.3.2-macos-universal.tar.gz
```

### SHA-256-Prüfsummen (v0.3.2)

Die Prüfsummen stehen auch als Datei [SHA256SUMS.txt](https://github.com/joberthel/openlnk/releases/download/v0.3.2/SHA256SUMS.txt) bei den [GitHub-Releases](https://github.com/joberthel/openlnk/releases/tag/v0.3.2) bereit:

```text
3aa22b66f44b718d07fa5520708062b8ea02ff68163f981ce9930867c9cbe027  openlnk-v0.3.2-macos-universal.tar.gz
b5a1d23e6451b704e08385cb3d631cbe9f8434224379f8dbc99b83165d17ea3f  openlnk-v0.3.2-linux-x86_64.tar.gz
26949d3a0d8f86043e6f998f111c18d1e1b30b071b5c810dfe5c0e080ce66144  openlnk-v0.3.2-linux-arm64.tar.gz
f3b973aac324a6dfa955aab9035ea5f2d264cea9971e4a1ec98575de2ee31156  openlnk-v0.3.2-windows-x86_64.zip
5c59a413d2856c4ba4b29ef014f701b205723520715399fcba39af48a1f3e787  openlnk-v0.3.2-dos16.zip
772f5d29657f1c5deb9631d939570d0ee5edec71b2f04159746bcb49b60eefc9  openlnk-v0.3.2-arduino-esp32.zip
```
