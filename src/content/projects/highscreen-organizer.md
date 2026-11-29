---
title: Highscreen Handy Organizer
summary: Ein geerbter DOS-5.0-Palmtop bekommt über RS-232, das originale INTERLNK-Protokoll und einen ESP32 endlich dauerhaften SD-Kartenspeicher samt WLAN-Anbindung.
status: aktiv
startedAt: 2026-11-25
---

Der **Highscreen Handy Organizer** ist ein winziger DOS-5.0-Palmtop und ein altes Erbstück von meinem Opa, das mein Bruder und ich über unseren Onkel bekommen haben. Auf genau diesem Gerät habe ich damals mit QBasic das Programmieren gelernt. Letztlich hat mich das zu meinem heutigen Beruf als Software Engineer gebracht.

![Der Highscreen Handy Organizer auf meinem Esstisch](../stories/bilder/highscreen-01-handy-organizer.jpg "Der Highscreen Handy Organizer auf meinem Esstisch")

Allerdings hat das Gerät im Alltag einen großen Haken: Fast alles liegt auf einer flüchtigen **RAM-Disk**. Außerdem ist die **9-Volt-Netzteilbuchse** schon immer defekt (der Pin ist abgebrochen), weshalb der Organizer ausschließlich mit zwei AA-Batterien läuft. Sind die leer, ist alles weg. Die beiden Steckplätze nehmen nur alte Speicherkarten bis maximal 1 MB auf. Passende Karten sind teuer, schwer zu finden, oft inkompatibel und am modernen PC kaum zu beschreiben.

**Das Projektziel:** Einen **ESP32 mit SD-Kartenslot** über die serielle Schnittstelle an den Organizer anschließen. Trotz des abgespeckten DOS ist das originale `INTERLNK` auf dem Gerät vorhanden. Darüber soll die SD-Karte einfach als normales Laufwerk erscheinen. Über das WLAN des ESP32 lassen sich Programme dann per Browser (Drag & Drop) vom modernen Rechner aus auf die Karte übertragen.
